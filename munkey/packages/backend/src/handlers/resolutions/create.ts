import { createHandler, jsonResponse } from '../handler-factory';
import { ResolutionService } from '../../services/resolution-service';

const service = new ResolutionService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { authorDelegateId: string; content: any };
    const resolution = await service.create(id, body.authorDelegateId, body.content);
    return jsonResponse(201, resolution);
});
