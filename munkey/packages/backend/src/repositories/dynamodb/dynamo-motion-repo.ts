import { PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Motion } from '@munkey/shared';
import { MotionRepository } from '../interfaces/motion-repository';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoMotionRepo implements MotionRepository {
    async create(motion: Motion): Promise<Motion> {
        const key = Keys.motion(motion.committeeId, motion.createdAt);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, motion as unknown as Record<string, unknown>),
        }));
        return motion;
    }

    async listPending(committeeId: string): Promise<Motion[]> {
        const { PK, SKPrefix } = Keys.motionsByCommittee(committeeId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            FilterExpression: '#status = :pending',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix, ':pending': 'pending' },
        }));
        return (result.Items ?? []).map((item) => fromItem<Motion>(item));
    }

    async updateStatus(committeeId: string, motionId: string, status: Motion['status']): Promise<void> {
        // Motions are keyed by timestamp, so we need to find the item first
        const motions = await this.listAll(committeeId);
        const motion = motions.find((m) => m.motionId === motionId);
        if (motion) {
            motion.status = status;
            await this.create(motion);
        }
    }

    private async listAll(committeeId: string): Promise<Motion[]> {
        const { PK, SKPrefix } = Keys.motionsByCommittee(committeeId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix },
        }));
        return (result.Items ?? []).map((item) => fromItem<Motion>(item));
    }
}
