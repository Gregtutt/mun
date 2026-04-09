import { Committee } from '@munkey/shared';

export interface CommitteeRepository {
    create(committee: Committee): Promise<Committee>;
    getById(conferenceId: string, committeeId: string): Promise<Committee | null>;
    getByPin(pin: string): Promise<Committee | null>;
    listByConference(conferenceId: string): Promise<Committee[]>;
    update(committee: Committee): Promise<Committee>;
}
