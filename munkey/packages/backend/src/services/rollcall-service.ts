import { AttendanceStatus, calculateQuorum } from '@munkey/shared';
import { DynamoDelegateRepo } from '../repositories/dynamodb/dynamo-delegate-repo';
import { DynamoEventLogRepo } from '../repositories/dynamodb/dynamo-event-log-repo';
import { WebSocketService } from './websocket-service';
import { DebateService } from './debate-service';

const delegateRepo = new DynamoDelegateRepo();
const eventLogRepo = new DynamoEventLogRepo();
const wsService = new WebSocketService();
const debateService = new DebateService();

export class RollCallService {
    async getAttendance(committeeId: string) {
        return delegateRepo.listByCommittee(committeeId);
    }

    async updateAttendance(committeeId: string, delegateId: string, status: AttendanceStatus) {
        await delegateRepo.updateAttendance(committeeId, delegateId, status);
    }

    async setAll(committeeId: string, status: AttendanceStatus) {
        await delegateRepo.setAllAttendance(committeeId, status);
    }

    async reset(committeeId: string) {
        await delegateRepo.resetAttendance(committeeId);
    }

    async completeRollCall(committeeId: string) {
        const delegates = await delegateRepo.listByCommittee(committeeId);
        const total = delegates.length;
        const present = delegates.filter((d) => d.attendance === 'present').length;
        const pav = delegates.filter((d) => d.attendance === 'present_and_voting').length;
        const quorum = calculateQuorum(total, present, pav);

        await eventLogRepo.append({
            committeeId,
            timestamp: new Date().toISOString(),
            type: 'roll_call_completed',
            description: `Roll call: ${quorum.count}/${total} (quorum ${quorum.met ? 'met' : 'not met'})`,
            metadata: quorum as unknown as Record<string, unknown>,
        });

        if (quorum.met) {
            await debateService.transition(committeeId, 'roll_call', 'agenda_setting', { quorumMet: true });
        }

        return quorum;
    }
}
