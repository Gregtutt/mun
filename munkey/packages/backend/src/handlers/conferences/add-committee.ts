import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { ConferenceService } from '../../services/conference-service';

const service = new ConferenceService();

export const handler = createHandler(async (event) => {
    const conferenceId = event.pathParameters?.id!;
    const body = event.body as unknown as { name: string; topic?: string; chairUserId?: string };
    const committee = await service.addCommittee(conferenceId, body);
    return jsonResponse(201, committee);
}).use(roleGuard(['admin']));
