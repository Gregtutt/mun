import { LogEvent } from '@munkey/shared';

export interface EventLogRepository {
    append(event: LogEvent): Promise<void>;
    listByCommittee(committeeId: string): Promise<LogEvent[]>;
}
