import { PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { Connection } from '@munkey/shared';
import { ConnectionRepository } from '../interfaces/connection-repository';
import { docClient, WS_TABLE_NAME } from './dynamo-client';

export class DynamoConnectionRepo implements ConnectionRepository {
    async save(connection: Connection): Promise<void> {
        await docClient.send(new PutCommand({
            TableName: WS_TABLE_NAME,
            Item: {
                connectionId: connection.connectionId,
                committeeId: connection.committeeId,
                userId: connection.userId,
                role: connection.role,
                connectedAt: connection.connectedAt,
                ttl: connection.ttl,
                GSI1PK: `COMM#${connection.committeeId}`,
            },
        }));
    }

    async delete(connectionId: string): Promise<void> {
        await docClient.send(new DeleteCommand({
            TableName: WS_TABLE_NAME,
            Key: { connectionId },
        }));
    }

    async findByCommitteeId(committeeId: string): Promise<Connection[]> {
        const result = await docClient.send(new QueryCommand({
            TableName: WS_TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'GSI1PK = :pk',
            ExpressionAttributeValues: { ':pk': `COMM#${committeeId}` },
        }));
        return (result.Items ?? []) as Connection[];
    }
}
