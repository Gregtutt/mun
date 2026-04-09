import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoConnectionRepo } from '../../repositories/dynamodb/dynamo-connection-repo';

const connectionRepo = new DynamoConnectionRepo();

/**
 * WebSocket $disconnect handler.
 */
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    const connectionId = event.requestContext.connectionId!;
    await connectionRepo.delete(connectionId);
    return { statusCode: 200, body: 'Disconnected' };
};
