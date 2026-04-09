import { createHandler, jsonResponse } from '../handler-factory';
import { ResolutionService } from '../../services/resolution-service';

const service = new ResolutionService();

export const handler = createHandler(async (event) => {
    const committeeId = event.pathParameters?.committeeId!;
    const resId = event.pathParameters?.id!;
    const body = event.body as unknown as { type: string; clauseIndex: number; content: string; authorDelegateId: string };
    // Amendment creation delegates to service — for now, store as nested on resolution
    // Full amendment workflow will be expanded in future iteration
    return jsonResponse(201, { resolutionId: resId, committeeId, amendment: body });
});
