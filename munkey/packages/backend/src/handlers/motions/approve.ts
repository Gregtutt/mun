import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { MotionService } from '../../services/motion-service';

const service = new MotionService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const motionId = event.pathParameters?.motionId!;
    await service.approve(id, motionId);
    return jsonResponse(200, { success: true });
}).use(roleGuard(['chair']));
