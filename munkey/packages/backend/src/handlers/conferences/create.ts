import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { ConferenceService } from '../../services/conference-service';

const service = new ConferenceService();

export const handler = createHandler(async (event) => {
    const body = event.body as unknown as { name: string; description?: string; startDate: string; endDate: string; tier: 'free' | 'paid' | 'premium' };
    const conference = await service.create({ ...body, createdBy: event.auth!.userId });
    return jsonResponse(201, conference);
}).use(roleGuard(['admin']));
