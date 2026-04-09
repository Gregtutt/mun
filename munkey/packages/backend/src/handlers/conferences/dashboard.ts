import { createHandler, jsonResponse } from '../handler-factory';
import { ConferenceService } from '../../services/conference-service';

const service = new ConferenceService();

export const handler = createHandler(async (event) => {
    const conferences = await service.listByUser(event.auth!.userId);
    return jsonResponse(200, { conferences });
});
