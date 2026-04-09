import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard } from '../../middleware';
import { DynamoDebateStateRepo } from '../../repositories/dynamodb/dynamo-debate-state-repo';
import { WebSocketService } from '../../services/websocket-service';

const repo = new DynamoDebateStateRepo();
const wsService = new WebSocketService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const body = event.body as unknown as { action: string; type: 'speech' | 'caucus'; duration?: number };
    const state = await repo.get(id);
    if (!state) return jsonResponse(404, { error: 'State not found' });

    const timer = state.timerState[body.type];
    const now = new Date().toISOString();

    switch (body.action) {
        case 'start':
            timer.status = 'running';
            timer.startedAt = now;
            timer.durationSeconds = body.duration ?? timer.durationSeconds;
            break;
        case 'pause':
            if (timer.status === 'running' && timer.startedAt) {
                const elapsed = (Date.now() - new Date(timer.startedAt).getTime()) / 1000;
                timer.pausedRemainingSeconds = Math.max(0, timer.durationSeconds - elapsed);
            }
            timer.status = 'paused';
            break;
        case 'resume':
            timer.status = 'running';
            timer.startedAt = now;
            timer.durationSeconds = timer.pausedRemainingSeconds ?? timer.durationSeconds;
            timer.pausedRemainingSeconds = undefined;
            break;
        case 'reset':
            timer.status = 'idle';
            timer.startedAt = undefined;
            timer.pausedRemainingSeconds = undefined;
            break;
        case 'adjust':
            timer.durationSeconds = Math.max(0, timer.durationSeconds + (body.duration ?? 0));
            break;
    }

    state.updatedAt = now;
    await repo.save(state);
    await wsService.broadcastToCommittee(id, { event: 'timer_update', payload: state.timerState });
    return jsonResponse(200, state.timerState);
}).use(roleGuard(['chair']));
