import { createHandler, jsonResponse } from '../handler-factory';
import { MotionService } from '../../services/motion-service';

const service = new MotionService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { delegateId: string; countryName: string; type: any; topic?: string; totalTimeSeconds?: number; speakingTimeSeconds?: number };
    const motion = await service.submit(id, body);
    return jsonResponse(201, motion);
});
