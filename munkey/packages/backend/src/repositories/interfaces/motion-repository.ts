import { Motion } from '@munkey/shared';

export interface MotionRepository {
    create(motion: Motion): Promise<Motion>;
    listPending(committeeId: string): Promise<Motion[]>;
    updateStatus(committeeId: string, motionId: string, status: Motion['status']): Promise<void>;
}
