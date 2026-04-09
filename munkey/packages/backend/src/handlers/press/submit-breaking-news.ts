import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { WebSocketService } from '../../services/websocket-service';

const ws = new WebSocketService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { headline: string; authorDelegateId: string };

    // Breaking news requires chair approval in full implementation
    // For now, broadcast directly
    await ws.broadcastToCommittee(id, {
        type: 'notification',
        payload: { headline: body.headline, author: body.authorDelegateId, kind: 'breaking_news' },
        timestamp: new Date().toISOString(),
    } as any);

    return jsonResponse(201, { success: true });
}).use(roleGuard(['observer']));
