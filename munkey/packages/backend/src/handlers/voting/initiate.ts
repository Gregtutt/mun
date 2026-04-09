import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { VotingService } from '../../services/voting-service';

const service = new VotingService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { subject: any; majorityRule: any };
    const vote = await service.initiate(id, body.subject, body.majorityRule);
    return jsonResponse(201, vote);
}).use(roleGuard(['chair']));
