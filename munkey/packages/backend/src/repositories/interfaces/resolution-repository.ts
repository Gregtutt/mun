import { Resolution, ResolutionStatus } from '@munkey/shared';

export interface ResolutionRepository {
    create(resolution: Resolution): Promise<Resolution>;
    getById(committeeId: string, resolutionId: string): Promise<Resolution | null>;
    listByCommittee(committeeId: string): Promise<Resolution[]>;
    update(resolution: Resolution): Promise<void>;
    transitionStatus(committeeId: string, resolutionId: string, expectedStatus: ResolutionStatus, update: Partial<Resolution>): Promise<void>;
}
