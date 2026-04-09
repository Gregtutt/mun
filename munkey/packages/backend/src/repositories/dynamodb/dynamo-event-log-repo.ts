import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { LogEvent } from '@munkey/shared';
import { EventLogRepository } from '../interfaces/event-log-repository';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoEventLogRepo implements EventLogRepository {
    async append(event: LogEvent): Promise<void> {
        const key = Keys.logEvent(event.committeeId, event.timestamp);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, event as unknown as Record<string, unknown>),
        }));
    }

    async listByCommittee(committeeId: string): Promise<LogEvent[]> {
        const { PK, SKPrefix } = Keys.logsByCommittee(committeeId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix },
        }));
        return (result.Items ?? []).map((item) => fromItem<LogEvent>(item));
    }
}
