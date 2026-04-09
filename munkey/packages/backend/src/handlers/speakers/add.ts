import { createHandler, jsonResponse } from '../handler-factory';
import { SpeakerService } from '../../services/speaker-service';

const service = new SpeakerService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { delegateId: string; countryName: string };
    await service.addSpeaker(id, body.delegateId, body.countryName);
    return jsonResponse(200, { success: true });
});
