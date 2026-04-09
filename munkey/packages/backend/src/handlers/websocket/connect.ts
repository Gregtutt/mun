import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoConnectionRepo } from '../../repositories/dynamodb/dynamo-connection-repo';

const connectionRepo = new DynamoConnectionRepo();

/**
 * WebSocket $connect handler — no Middy stack (API Gateway WebSocket uses different event shape).
 */
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const connectionId = event.requestContext.connectionId!;
    const committeeId = event.queryStringParameters?.committeeId;
    const userId = event.queryStringParameters?.userId;

    if (!committeeId) {
        return { statusCode: 400, body: 'Missing committeeId' };
    }

    await connectionRepo.save({
        connectionId,
        committeeId,
        userId: userId ?? 'anonymous',
        role: 'delegate',
        connectedAt: new Date().toISOString(),
        ttl: Math.floor(Date.now() / 1000) + 86400, // 24h TTL
    });

    return { statusCode: 200, body: 'Connected' };
};
