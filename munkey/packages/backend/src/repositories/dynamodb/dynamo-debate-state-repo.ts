import { PutCommand, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { DebateState, DebateStage } from '@munkey/shared';
import { DebateStateRepository } from '../interfaces/debate-state-repository';
import { ConflictError } from '../../middleware/errors';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoDebateStateRepo implements DebateStateRepository {
    async get(committeeId: string): Promise<DebateState | null> {
        const key = Keys.debateState(committeeId);
        const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key }));
        return result.Item ? fromItem<DebateState>(result.Item) : null;
    }

    async save(state: DebateState): Promise<void> {
        const key = Keys.debateState(state.committeeId);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, state as unknown as Record<string, unknown>),
        }));
    }

    async transitionStage(committeeId: string, expectedStage: DebateStage, update: Partial<DebateState>): Promise<void> {
        const key = Keys.debateState(committeeId);
        try {
            const setExpressions: string[] = ['updatedAt = :now'];
            const values: Record<string, unknown> = {
                ':expected': expectedStage,
                ':now': new Date().toISOString(),
            };

            for (const [k, v] of Object.entries(update)) {
                if (k !== 'committeeId') {
                    setExpressions.push(`#${k} = :${k}`);
                    values[`:${k}`] = v;
                }
            }

            const names: Record<string, string> = {};
            for (const [k] of Object.entries(update)) {
                if (k !== 'committeeId') {
                    names[`#${k}`] = k;
                }
            }

            await docClient.send(new UpdateCommand({
                TableName: TABLE_NAME,
                Key: key,
                UpdateExpression: `SET ${setExpressions.join(', ')}`,
                ConditionExpression: 'stage = :expected',
                ExpressionAttributeValues: values,
                ...(Object.keys(names).length > 0 ? { ExpressionAttributeNames: names } : {}),
            }));
        } catch (err: unknown) {
            if ((err as { name?: string }).name === 'ConditionalCheckFailedException') {
                throw new ConflictError('State transition conflict — stage has changed', { expectedStage });
            }
            throw err;
        }
    }
}
