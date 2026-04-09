import { Conference } from '@munkey/shared';

export interface ConferenceRepository {
    create(conference: Conference): Promise<Conference>;
    getById(conferenceId: string): Promise<Conference | null>;
    update(conference: Conference): Promise<Conference>;
    listByUser(userId: string): Promise<Conference[]>;
}
