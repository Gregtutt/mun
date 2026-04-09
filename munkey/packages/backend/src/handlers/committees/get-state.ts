import { createHandler, jsonResponse } from '../handler-factory';
import { DebateService } from '../../services/debate-service';

const service = new DebateService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const state = await service.getState(id);
    return jsonResponse(200, state);
});
