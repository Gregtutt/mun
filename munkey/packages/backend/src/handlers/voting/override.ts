import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { VotingService } from '../../services/voting-service';

const service = new VotingService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const voteId = event.pathParameters?.voteId!;
    const body = event.body as unknown as { yes: number; no: number; abstain: number };
    const result = await service.override(id, voteId, body.yes, body.no, body.abstain);
    return jsonResponse(200, result);
}).use(roleGuard(['chair']));
