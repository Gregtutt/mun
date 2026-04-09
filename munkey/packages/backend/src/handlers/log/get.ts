import { createHandler, jsonResponse } from '../handler-factory';
import { DynamoEventLogRepo } from '../../repositories/dynamodb/dynamo-event-log-repo';

const logRepo = new DynamoEventLogRepo();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const events = await logRepo.listByCommittee(id);
    return jsonResponse(200, { events });
});
