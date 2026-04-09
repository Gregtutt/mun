import { createHandler, jsonResponse } from '../handler-factory';
import { SpeakerService } from '../../services/speaker-service';

const service = new SpeakerService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { type: string; targetDelegateId?: string };
    // Yield handling — advance to next speaker
    const queue = await service.nextSpeaker(id);
    return jsonResponse(200, queue);
});
