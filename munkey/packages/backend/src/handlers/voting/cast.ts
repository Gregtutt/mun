import { createHandler, jsonResponse } from '../handler-factory';
import { VotingService } from '../../services/voting-service';

const service = new VotingService();

export const handler = createHandler(async (event) => {
    const voteId = event.pathParameters?.voteId!;
    const body = event.body as unknown as { delegateId: string; choice: any };
    await service.cast(voteId, body.delegateId, body.choice);
    return jsonResponse(200, { success: true });
});
