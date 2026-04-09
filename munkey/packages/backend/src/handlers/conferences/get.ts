import { createHandler, jsonResponse } from '../handler-factory';
import { ConferenceService } from '../../services/conference-service';

const service = new ConferenceService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const conference = await service.getById(id);
    return jsonResponse(200, conference);
});
