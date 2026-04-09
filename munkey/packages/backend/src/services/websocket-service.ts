import { ApiGatewayManagementApiClient, PostToConnectionCommand } from '@aws-sdk/client-apigatewaymanagementapi';
import { ServerEvent } from '@munkey/shared';
import { DynamoConnectionRepo } from '../repositories/dynamodb/dynamo-connection-repo';

const connectionRepo = new DynamoConnectionRepo();

let apiGwClient: ApiGatewayManagementApiClient | null = null;

function getApiGwClient(): ApiGatewayManagementApiClient {
    if (!apiGwClient) {
        apiGwClient = new ApiGatewayManagementApiClient({
            endpoint: process.env.WEBSOCKET_API_ENDPOINT,
        });
    }
    return apiGwClient;
}

export class WebSocketService {
    async broadcastToCommittee(committeeId: string, event: ServerEvent): Promise<void> {
        const connections = await connectionRepo.findByCommitteeId(committeeId);
        const client = getApiGwClient();

        const postCalls = connections.map(async (conn) => {
            try {
                await client.send(new PostToConnectionCommand({
                    ConnectionId: conn.connectionId,
                    Data: Buffer.from(JSON.stringify(event)),
                }));
            } catch (err: unknown) {
                if ((err as { statusCode?: number }).statusCode === 410) {
                    await connectionRepo.delete(conn.connectionId);
                }
            }
        });

        await Promise.allSettled(postCalls);
    }
}
