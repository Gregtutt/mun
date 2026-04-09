import { Motion, MotionType, getAvailableMotions, MOTION_CONFIGS } from '@munkey/shared';
import { v4 as uuid } from 'uuid';
import { DynamoMotionRepo } from '../repositories/dynamodb/dynamo-motion-repo';
import { DynamoDebateStateRepo } from '../repositories/dynamodb/dynamo-debate-state-repo';
import { DynamoEventLogRepo } from '../repositories/dynamodb/dynamo-event-log-repo';
import { WebSocketService } from './websocket-service';
import { ValidationError } from '../middleware/errors';

const motionRepo = new DynamoMotionRepo();
const debateStateRepo = new DynamoDebateStateRepo();
const eventLogRepo = new DynamoEventLogRepo();
const wsService = new WebSocketService();

export class MotionService {
    async getAvailable(committeeId: string): Promise<MotionType[]> {
        const state = await debateStateRepo.get(committeeId);
        return getAvailableMotions(state?.stage ?? 'roll_call');
    }

    async submit(committeeId: string, input: { delegateId: string; countryName: string; type: MotionType; topic?: string; totalTimeSeconds?: number; speakingTimeSeconds?: number; linkedMotionId?: string }): Promise<Motion> {
        const state = await debateStateRepo.get(committeeId);
        const available = getAvailableMotions(state?.stage ?? 'roll_call');
        if (!available.includes(input.type)) {
            throw new ValidationError(`Motion type '${input.type}' is not available in stage '${state?.stage}'`);
        }

        const config = MOTION_CONFIGS[input.type];
        const motion: Motion = {
            motionId: uuid(),
            committeeId,
            ...input,
            status: 'pending',
            requiresVote: config.requiresVote,
            majorityRule: config.majorityRule,
            createdAt: new Date().toISOString(),
        };

        await motionRepo.create(motion);
        await eventLogRepo.append({
            committeeId, timestamp: new Date().toISOString(),
            type: 'motion_submitted', description: `${input.countryName} submitted: ${config.label}`,
        });
        await wsService.broadcastToCommittee(committeeId, { event: 'motion_update', payload: motion });
        return motion;
    }

    async approve(committeeId: string, motionId: string): Promise<void> {
        await motionRepo.updateStatus(committeeId, motionId, 'approved');
        await eventLogRepo.append({
            committeeId, timestamp: new Date().toISOString(),
            type: 'motion_approved', description: `Motion ${motionId} approved`,
        });
    }

    async deny(committeeId: string, motionId: string): Promise<void> {
        await motionRepo.updateStatus(committeeId, motionId, 'denied');
        await eventLogRepo.append({
            committeeId, timestamp: new Date().toISOString(),
            type: 'motion_denied', description: `Motion ${motionId} denied`,
        });
    }

    async listPending(committeeId: string): Promise<Motion[]> {
        return motionRepo.listPending(committeeId);
    }
}
