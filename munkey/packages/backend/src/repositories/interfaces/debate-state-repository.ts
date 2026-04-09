import { DebateState, DebateStage } from '@munkey/shared';

export interface DebateStateRepository {
    get(committeeId: string): Promise<DebateState | null>;
    save(state: DebateState): Promise<void>;
    /** Conditional update: only succeeds if current stage matches expectedStage. */
    transitionStage(committeeId: string, expectedStage: DebateStage, update: Partial<DebateState>): Promise<void>;
}
