import { AttendanceStatus, Delegate } from '@munkey/shared';

export interface DelegateRepository {
    create(delegate: Delegate): Promise<Delegate>;
    getById(committeeId: string, delegateId: string): Promise<Delegate | null>;
    listByCommittee(committeeId: string): Promise<Delegate[]>;
    updateAttendance(committeeId: string, delegateId: string, status: AttendanceStatus): Promise<void>;
    setAllAttendance(committeeId: string, status: AttendanceStatus): Promise<void>;
    resetAttendance(committeeId: string): Promise<void>;
}
