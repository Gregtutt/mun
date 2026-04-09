import { QueuedSpeaker, SpeakerQueueState } from '@munkey/shared';
import { DynamoDebateStateRepo } from '../repositories/dynamodb/dynamo-debate-state-repo';
import { DynamoEventLogRepo } from '../repositories/dynamodb/dynamo-event-log-repo';
import { WebSocketService } from './websocket-service';
import { ValidationError } from '../middleware/errors';

const debateStateRepo = new DynamoDebateStateRepo();
const eventLogRepo = new DynamoEventLogRepo();
const wsService = new WebSocketService();

export class SpeakerService {
    async addSpeaker(committeeId: string, delegateId: string, countryName: string) {
        const state = await debateStateRepo.get(committeeId);
        if (!state) throw new ValidationError('Debate state not found');

        const speaker: QueuedSpeaker = { delegateId, countryName, addedAt: new Date().toISOString() };
        state.speakerQueue.speakers.push(speaker);
        state.updatedAt = new Date().toISOString();
        await debateStateRepo.save(state);
        await wsService.broadcastToCommittee(committeeId, { event: 'speaker_change', payload: state.speakerQueue });
    }

    async removeSpeaker(committeeId: string, delegateId: string) {
        const state = await debateStateRepo.get(committeeId);
        if (!state) throw new ValidationError('Debate state not found');

        state.speakerQueue.speakers = state.speakerQueue.speakers.filter((s) => s.delegateId !== delegateId);
        state.updatedAt = new Date().toISOString();
        await debateStateRepo.save(state);
        await wsService.broadcastToCommittee(committeeId, { event: 'speaker_change', payload: state.speakerQueue });
    }

    async nextSpeaker(committeeId: string) {
        const state = await debateStateRepo.get(committeeId);
        if (!state) throw new ValidationError('Debate state not found');

        const queue = state.speakerQueue;
        if (queue.currentSpeakerIndex >= 0) {
            const current = queue.speakers[queue.currentSpeakerIndex];
            if (current) {
                await eventLogRepo.append({
                    committeeId, timestamp: new Date().toISOString(),
                    type: 'speaker_end', description: `${current.countryName} finished speaking`,
                });
            }
        }

        queue.currentSpeakerIndex++;
        if (queue.currentSpeakerIndex < queue.speakers.length) {
            const next = queue.speakers[queue.currentSpeakerIndex];
            await eventLogRepo.append({
                committeeId, timestamp: new Date().toISOString(),
                type: 'speaker_start', description: `${next.countryName} has the floor`,
            });
        }

        state.updatedAt = new Date().toISOString();
        await debateStateRepo.save(state);
        await wsService.broadcastToCommittee(committeeId, { event: 'speaker_change', payload: queue });
        return queue;
    }

    async reorder(committeeId: string, orderedDelegateIds: string[]) {
        const state = await debateStateRepo.get(committeeId);
        if (!state) throw new ValidationError('Debate state not found');

        const speakerMap = new Map(state.speakerQueue.speakers.map((s) => [s.delegateId, s]));
        state.speakerQueue.speakers = orderedDelegateIds
            .map((id) => speakerMap.get(id))
            .filter((s): s is QueuedSpeaker => !!s);

        state.updatedAt = new Date().toISOString();
        await debateStateRepo.save(state);
        await wsService.broadcastToCommittee(committeeId, { event: 'speaker_change', payload: state.speakerQueue });
    }
}
