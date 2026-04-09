import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { WebSocketService } from '../../services/websocket-service';

const ws = new WebSocketService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { title: string; content: string; authorDelegateId: string };

    // Press articles are broadcast to observers — stored as log events
    await ws.broadcastToCommittee(id, {
        type: 'press_article',
        payload: { title: body.title, content: body.content, author: body.authorDelegateId },
        timestamp: new Date().toISOString(),
    } as any);

    return jsonResponse(201, { success: true });
}).use(roleGuard(['observer']));
