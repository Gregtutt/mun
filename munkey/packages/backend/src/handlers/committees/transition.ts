import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { DebateService } from '../../services/debate-service';

const service = new DebateService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { action: string; expectedStage?: string; newStage?: string };

    let state;
    if (body.action === 'suspend') {
        state = await service.suspend(id);
    } else if (body.action === 'resume') {
        state = await service.resume(id);
    } else {
        state = await service.transition(id, body.expectedStage as any, body.newStage as any);
    }
    return jsonResponse(200, state);
}).use(roleGuard(['chair']));
