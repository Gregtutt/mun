import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { SpeakerService } from '../../services/speaker-service';

const service = new SpeakerService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const delId = event.pathParameters?.delId!;
    await service.removeSpeaker(id, delId);
    return jsonResponse(200, { success: true });
}).use(roleGuard(['chair']));
