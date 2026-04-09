import { PutCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { Committee } from '@munkey/shared';
import { CommitteeRepository } from '../interfaces/committee-repository';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoCommitteeRepo implements CommitteeRepository {
    async create(committee: Committee): Promise<Committee> {
        const key = Keys.committee(committee.conferenceId, committee.committeeId);
        const pinIndex = Keys.pinIndex(committee.pin);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, committee as unknown as Record<string, unknown>, pinIndex),
        }));
        return committee;
    }

    async getById(conferenceId: string, committeeId: string): Promise<Committee | null> {
        const key = Keys.committee(conferenceId, committeeId);
        const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key }));
        return result.Item ? fromItem<Committee>(result.Item) : null;
    }

    async getByPin(pin: string): Promise<Committee | null> {
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'GSI1PK = :pk',
            ExpressionAttributeValues: { ':pk': `PIN#${pin}` },
            Limit: 1,
        }));
        return result.Items?.[0] ? fromItem<Committee>(result.Items[0]) : null;
    }

    async listByConference(conferenceId: string): Promise<Committee[]> {
        const { PK, SKPrefix } = Keys.committeesByConference(conferenceId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix },
        }));
        return (result.Items ?? []).map((item) => fromItem<Committee>(item));
    }

    async update(committee: Committee): Promise<Committee> {
        return this.create(committee); // PutCommand overwrites
    }
}
