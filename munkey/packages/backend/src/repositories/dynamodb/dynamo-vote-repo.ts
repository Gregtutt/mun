import { PutCommand, GetCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Vote, VoteRecord, VoteResult } from '@munkey/shared';
import { VoteRepository } from '../interfaces/vote-repository';
import { ConflictError } from '../../middleware/errors';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoVoteRepo implements VoteRepository {
    async create(vote: Vote): Promise<Vote> {
        const key = Keys.vote(vote.voteId);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, vote as unknown as Record<string, unknown>),
        }));
        return vote;
    }

    async getById(voteId: string): Promise<Vote | null> {
        const key = Keys.vote(voteId);
        const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key }));
        return result.Item ? fromItem<Vote>(result.Item) : null;
    }

    async close(voteId: string): Promise<void> {
        const key = Keys.vote(voteId);
        await docClient.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: key,
            UpdateExpression: 'SET #status = :closed, closedAt = :now',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':closed': 'closed', ':now': new Date().toISOString() },
        }));
    }

    async castVote(record: VoteRecord): Promise<void> {
        const key = Keys.voteRecord(record.voteId, record.delegateId);
        try {
            await docClient.send(new PutCommand({
                TableName: TABLE_NAME,
                Item: toItem(key, record as unknown as Record<string, unknown>),
                ConditionExpression: 'attribute_not_exists(PK)', // Idempotent: prevent double-voting
            }));
        } catch (err: unknown) {
            if ((err as { name?: string }).name === 'ConditionalCheckFailedException') {
                throw new ConflictError('Vote already cast by this delegate');
            }
            throw err;
        }
    }

    async getRecords(voteId: string): Promise<VoteRecord[]> {
        const { PK, SKPrefix } = Keys.voteRecords(voteId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix },
        }));
        return (result.Items ?? []).map((item) => fromItem<VoteRecord>(item));
    }

    async getResult(voteId: string): Promise<VoteResult> {
        const vote = await this.getById(voteId);
        const records = await this.getRecords(voteId);
        let yes = 0, no = 0, abstain = 0;
        for (const r of records) {
            if (r.choice === 'yes') yes++;
            else if (r.choice === 'no') no++;
            else abstain++;
        }
        const { calculateMajority } = await import('@munkey/shared');
        const majority = calculateMajority(yes, no, abstain, vote?.majorityRule ?? 'simple');
        return {
            voteId,
            yes,
            no,
            abstain,
            totalEligible: records.length,
            passed: majority.passed,
            majorityRule: vote?.majorityRule ?? 'simple',
        };
    }
}
