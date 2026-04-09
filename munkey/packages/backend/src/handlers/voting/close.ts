import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { VotingService } from '../../services/voting-service';

const service = new VotingService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const voteId = event.pathParameters?.voteId!;
    const result = await service.close(id, voteId);
    return jsonResponse(200, result);
}).use(roleGuard(['chair']));
