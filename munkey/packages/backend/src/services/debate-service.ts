import { DebateState, DebateStage, SuspendedSnapshot, TimerState, SpeakerQueueState } from '@munkey/shared';
import { DynamoDebateStateRepo } from '../repositories/dynamodb/dynamo-debate-state-repo';
import { DynamoEventLogRepo } from '../repositories/dynamodb/dynamo-event-log-repo';
import { WebSocketService } from './websocket-service';
import { ConflictError, ValidationError } from '../middleware/errors';

const debateStateRepo = new DynamoDebateStateRepo();
const eventLogRepo = new DynamoEventLogRepo();
const wsService = new WebSocketService();

const DEFAULT_TIMER: TimerState = {
    speech: { status: 'idle', durationSeconds: 0 },
    caucus: { status: 'idle', durationSeconds: 0 },
};

const DEFAULT_QUEUE: SpeakerQueueState = {
    queueType: 'gsl',
    speakers: [],
    currentSpeakerIndex: -1,
};

export class DebateService {
    async initializeState(committeeId: string): Promise<DebateState> {
        const state: DebateState = {
            committeeId,
            stage: 'roll_call',
            quorumMet: false,
            speakerQueue: DEFAULT_QUEUE,
            activeMotions: [],
            timerState: DEFAULT_TIMER,
            updatedAt: new Date().toISOString(),
        };
        await debateStateRepo.save(state);
        return state;
    }

    async getState(committeeId: string): Promise<DebateState> {
        const state = await debateStateRepo.get(committeeId);
        if (!state) {
            return this.initializeState(committeeId);
        }
        return state;
    }

    async transition(committeeId: string, expectedStage: DebateStage, newStage: DebateStage, extras?: Partial<DebateState>): Promise<DebateState> {
        const update: Partial<DebateState> = { stage: newStage, ...extras };

        await debateStateRepo.transitionStage(committeeId, expectedStage, update);

        await eventLogRepo.append({
            committeeId,
            timestamp: new Date().toISOString(),
            type: 'stage_transition',
            description: `Transitioned from ${expectedStage} to ${newStage}`,
            metadata: { from: expectedStage, to: newStage },
        });

        const newState = await debateStateRepo.get(committeeId);
        if (newState) {
            await wsService.broadcastToCommittee(committeeId, { event: 'state_change', payload: newState });
        }
        return newState!;
    }

    async suspend(committeeId: string): Promise<DebateState> {
        const current = await this.getState(committeeId);
        if (current.stage === 'adjourned') throw new ValidationError('Cannot suspend an adjourned meeting');
        if (current.stage === 'suspended') throw new ValidationError('Meeting is already suspended');

        const snapshot: SuspendedSnapshot = {
            stage: current.stage,
            speakerQueue: current.speakerQueue,
            timerState: current.timerState,
            activeMotions: current.activeMotions,
            currentTopic: current.currentTopic,
        };

        return this.transition(committeeId, current.stage, 'suspended', {
            previousStage: current.stage,
            suspendedSnapshot: snapshot,
        });
    }

    async resume(committeeId: string): Promise<DebateState> {
        const current = await this.getState(committeeId);
        if (current.stage !== 'suspended') throw new ValidationError('Meeting is not suspended');
        if (!current.suspendedSnapshot) throw new ValidationError('No snapshot to restore');

        const snapshot = current.suspendedSnapshot;
        return this.transition(committeeId, 'suspended', snapshot.stage, {
            speakerQueue: snapshot.speakerQueue,
            timerState: snapshot.timerState,
            activeMotions: snapshot.activeMotions,
            currentTopic: snapshot.currentTopic,
            suspendedSnapshot: undefined,
            previousStage: undefined,
        });
    }
}
