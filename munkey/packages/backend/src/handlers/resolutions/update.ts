import { createHandler, jsonResponse } from '../handler-factory';
import { ResolutionService } from '../../services/resolution-service';

const service = new ResolutionService();

export const handler = createHandler(async (event) => {
    const committeeId = event.pathParameters?.committeeId!;
    const resId = event.pathParameters?.id!;
    const body = event.body as unknown as { content: any };
    await service.update(committeeId, resId, body.content);
    return jsonResponse(200, { success: true });
});
