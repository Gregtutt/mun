import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { RollCallService } from '../../services/rollcall-service';

const service = new RollCallService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    await service.reset(id);
    return jsonResponse(200, { success: true });
}).use(roleGuard(['chair']));
