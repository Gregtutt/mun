import { useState, useEffect, useCallback } from 'react';
import type { Vote, VoteResult, VoteChoice, MajorityRule } from '@munkey/shared';
import { apiClient } from '@/api/client';
import { useRealTime } from '@/contexts/RealTimeContext';

export function useVoting(committeeId: string) {
    const [activeVote, setActiveVote] = useState<Vote | null>(null);
    const [result, setResult] = useState<VoteResult | null>(null);
    const { subscribe } = useRealTime();

    useEffect(() => {
        const unsub = subscribe('vote_update', (payload) => {
            const data = payload as Vote | VoteResult;
            if ('passed' in data) setResult(data);
            else setActiveVote(data);
        });
        return unsub;
    }, [subscribe]);

    const initiate = useCallback(
        (subject: { type: string; id: string; title: string }, majorityRule: MajorityRule) =>
            apiClient.post<Vote>(`/api/committees/${committeeId}/votes`, { subject, majorityRule }),
        [committeeId],
    );

    const cast = useCallback(
        (voteId: string, delegateId: string, choice: VoteChoice) =>
            apiClient.post(`/api/committees/${committeeId}/votes/${voteId}/cast`, { delegateId, choice }),
        [committeeId],
    );

    const close = useCallback(
        (voteId: string) => apiClient.post<VoteResult>(`/api/committees/${committeeId}/votes/${voteId}/close`),
        [committeeId],
    );

    return { activeVote, result, initiate, cast, close, setActiveVote, setResult };
}
