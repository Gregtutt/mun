import { createHandler, jsonResponse } from '../handler-factory';
import { MotionService } from '../../services/motion-service';

const service = new MotionService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const motions = await service.listPending(id);
    return jsonResponse(200, { motions });
});
