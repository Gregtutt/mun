import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { ConferenceService } from '../../services/conference-service';

const service = new ConferenceService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as Record<string, unknown>;
    const existing = await service.getById(id);
    const updated = await service.update({ ...existing, ...body });
    return jsonResponse(200, updated);
}).use(roleGuard(['admin']));
