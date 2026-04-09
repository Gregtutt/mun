import { PutCommand, GetCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Resolution, ResolutionStatus } from '@munkey/shared';
import { ResolutionRepository } from '../interfaces/resolution-repository';
import { ConflictError } from '../../middleware/errors';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoResolutionRepo implements ResolutionRepository {
    async create(resolution: Resolution): Promise<Resolution> {
        const key = Keys.resolution(resolution.committeeId, resolution.resolutionId);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, resolution as unknown as Record<string, unknown>),
        }));
        return resolution;
    }

    async getById(committeeId: string, resolutionId: string): Promise<Resolution | null> {
        const key = Keys.resolution(committeeId, resolutionId);
        const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key }));
        return result.Item ? fromItem<Resolution>(result.Item) : null;
    }

    async listByCommittee(committeeId: string): Promise<Resolution[]> {
        const { PK, SKPrefix } = Keys.resolutionsByCommittee(committeeId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix },
        }));
        return (result.Items ?? []).map((item) => fromItem<Resolution>(item));
    }

    async update(resolution: Resolution): Promise<void> {
        await this.create(resolution);
    }

    async transitionStatus(committeeId: string, resolutionId: string, expectedStatus: ResolutionStatus, update: Partial<Resolution>): Promise<void> {
        const key = Keys.resolution(committeeId, resolutionId);
        try {
            await docClient.send(new UpdateCommand({
                TableName: TABLE_NAME,
                Key: key,
                UpdateExpression: 'SET #status = :newStatus, updatedAt = :now',
                ConditionExpression: '#status = :expected',
                ExpressionAttributeNames: { '#status': 'status' },
                ExpressionAttributeValues: {
                    ':expected': expectedStatus,
                    ':newStatus': update.status,
                    ':now': new Date().toISOString(),
                },
            }));
        } catch (err: unknown) {
            if ((err as { name?: string }).name === 'ConditionalCheckFailedException') {
                throw new ConflictError('Resolution status transition conflict', { expectedStatus });
            }
            throw err;
        }
    }
}
