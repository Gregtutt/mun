import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { RollCallService } from '../../services/rollcall-service';

const service = new RollCallService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { status: any };
    await service.setAll(id, body.status);
    return jsonResponse(200, { success: true });
}).use(roleGuard(['chair']));
