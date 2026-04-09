import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { SpeakerService } from '../../services/speaker-service';

const service = new SpeakerService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const queue = await service.nextSpeaker(id);
    return jsonResponse(200, queue);
}).use(roleGuard(['chair']));
