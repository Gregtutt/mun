import { createHandler, jsonResponse } from '../handler-factory';
import { RollCallService } from '../../services/rollcall-service';

const service = new RollCallService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const delegates = await service.getAttendance(id);
    return jsonResponse(200, { delegates });
});
