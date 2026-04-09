import { Vote, VoteRecord, VoteResult, VoteSubject, MajorityRule, calculateMajority } from '@munkey/shared';
import { v4 as uuid } from 'uuid';
import { DynamoVoteRepo } from '../repositories/dynamodb/dynamo-vote-repo';
import { DynamoEventLogRepo } from '../repositories/dynamodb/dynamo-event-log-repo';
import { WebSocketService } from './websocket-service';
import { ValidationError } from '../middleware/errors';

const voteRepo = new DynamoVoteRepo();
const eventLogRepo = new DynamoEventLogRepo();
const wsService = new WebSocketService();

export class VotingService {
    async initiate(committeeId: string, subject: VoteSubject, majorityRule: MajorityRule): Promise<Vote> {
        const vote: Vote = {
            voteId: uuid(),
            committeeId,
            subject,
            status: 'open',
            majorityRule,
            createdAt: new Date().toISOString(),
        };
        await voteRepo.create(vote);
        await eventLogRepo.append({
            committeeId, timestamp: new Date().toISOString(),
            type: 'vote_started', description: `Vote started: ${subject.title}`,
        });
        await wsService.broadcastToCommittee(committeeId, { event: 'vote_update', payload: vote });
        return vote;
    }

    async cast(voteId: string, delegateId: string, choice: VoteRecord['choice']): Promise<void> {
        const vote = await voteRepo.getById(voteId);
        if (!vote) throw new ValidationError('Vote not found');
        if (vote.status !== 'open') throw new ValidationError('Vote is closed');

        await voteRepo.castVote({
            voteId, delegateId, choice, castAt: new Date().toISOString(),
        });
    }

    async close(committeeId: string, voteId: string): Promise<VoteResult> {
        await voteRepo.close(voteId);
        const result = await voteRepo.getResult(voteId);

        await eventLogRepo.append({
            committeeId, timestamp: new Date().toISOString(),
            type: 'vote_completed',
            description: `Vote completed: ${result.passed ? 'PASSED' : 'FAILED'} (${result.yes}-${result.no}-${result.abstain})`,
            metadata: result as unknown as Record<string, unknown>,
        });
        await wsService.broadcastToCommittee(committeeId, { event: 'vote_update', payload: result });
        return result;
    }

    async override(committeeId: string, voteId: string, yes: number, no: number, abstain: number): Promise<VoteResult> {
        const vote = await voteRepo.getById(voteId);
        if (!vote) throw new ValidationError('Vote not found');

        const majority = calculateMajority(yes, no, abstain, vote.majorityRule);
        const result: VoteResult = {
            voteId, yes, no, abstain,
            totalEligible: yes + no + abstain,
            passed: majority.passed,
            majorityRule: vote.majorityRule,
        };

        await voteRepo.close(voteId);
        await wsService.broadcastToCommittee(committeeId, { event: 'vote_update', payload: result });
        return result;
    }
}
