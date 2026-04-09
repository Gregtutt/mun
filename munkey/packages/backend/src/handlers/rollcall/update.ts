import { createHandler, jsonResponse } from '../handler-factory';
import { RollCallService } from '../../services/rollcall-service';

const service = new RollCallService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { delegateId: string; status: any };
    await service.updateAttendance(id, body.delegateId, body.status);
    return jsonResponse(200, { success: true });
});
