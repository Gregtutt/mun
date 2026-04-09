import { createHandler, jsonResponse } from '../handler-factory';
import { ResolutionService } from '../../services/resolution-service';

const service = new ResolutionService();

export const handler = createHandler(async (event) => {
    const committeeId = event.pathParameters?.committeeId!;
    const resId = event.pathParameters?.id!;
    await service.submit(committeeId, resId);
    return jsonResponse(200, { success: true });
});
