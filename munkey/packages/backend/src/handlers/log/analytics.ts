import { createHandler, jsonResponse } from '../handler-factory';
import { DynamoEventLogRepo } from '../../repositories/dynamodb/dynamo-event-log-repo';

const logRepo = new DynamoEventLogRepo();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const events = await logRepo.listByCommittee(id);

    // Basic analytics: count events by type
    const byType: Record<string, number> = {};
    for (const e of events) {
        byType[e.type] = (byType[e.type] ?? 0) + 1;
    }

    return jsonResponse(200, {
        totalEvents: events.length,
        byType,
        firstEvent: events[0]?.timestamp ?? null,
        lastEvent: events[events.length - 1]?.timestamp ?? null,
    });
});
