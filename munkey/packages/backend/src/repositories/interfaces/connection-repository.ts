import { Connection } from '@munkey/shared';

export interface ConnectionRepository {
    save(connection: Connection): Promise<void>;
    delete(connectionId: string): Promise<void>;
    findByCommitteeId(committeeId: string): Promise<Connection[]>;
}
