import { Vote, VoteRecord, VoteResult } from '@munkey/shared';

export interface VoteRepository {
    create(vote: Vote): Promise<Vote>;
    getById(voteId: string): Promise<Vote | null>;
    close(voteId: string): Promise<void>;
    /** Idempotent: conditional write prevents double-voting. */
    castVote(record: VoteRecord): Promise<void>;
    getRecords(voteId: string): Promise<VoteRecord[]>;
    getResult(voteId: string): Promise<VoteResult>;
}
