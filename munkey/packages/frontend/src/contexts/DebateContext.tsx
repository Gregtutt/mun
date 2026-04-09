import { createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode } from 'react';
import type { DebateState, DebateStage, QueuedSpeaker, MotionType, Motion, SpeakerQueueState } from '@munkey/shared';
import { getAvailableMotions } from '@munkey/shared';
import { apiClient } from '@/api/client';
import { useRealTime } from './RealTimeContext';

interface DebateContextValue {
    state: DebateState | null;
    isLoading: boolean;
    dispatch: (event: string, payload?: unknown) => Promise<void>;
    currentStage: DebateStage;
    currentSpeaker: QueuedSpeaker | null;
    isQuorumMet: boolean;
    availableMotions: MotionType[];
    /** Optimistically update local state without waiting for server */
    updateLocal: (updater: (prev: DebateState) => DebateState) => void;
}

const DebateCtx = createContext<DebateContextValue | null>(null);

export function DebateProvider({ committeeId, children }: { committeeId: string; children: ReactNode }) {
    const [state, setState] = useState<DebateState | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { subscribe } = useRealTime();

    useEffect(() => {
        apiClient.get<DebateState>(`/api/committees/${committeeId}/state`)
            .then(setState)
            .finally(() => setIsLoading(false));
    }, [committeeId]);

    useEffect(() => {
        const unsub = subscribe('state_change', (payload) => setState(payload as DebateState));
        return unsub;
    }, [subscribe]);

    const dispatch = useCallback(async (event: string, payload?: unknown) => {
        try {
            const updated = await apiClient.post<DebateState>(`/api/committees/${committeeId}/transition`, { event, payload });
            if (updated && updated.committeeId) {
                setState(updated);
            }
        } catch {
            // If server fails, local state remains — that's fine for local dev
        }
    }, [committeeId]);

    const updateLocal = useCallback((updater: (prev: DebateState) => DebateState) => {
        setState((prev) => prev ? updater(prev) : prev);
    }, []);

    const currentStage = state?.stage ?? 'roll_call';
    const currentSpeaker = state?.speakerQueue?.speakers[state.speakerQueue.currentSpeakerIndex] ?? null;
    const isQuorumMet = state?.quorumMet ?? false;
    const availableMotions = getAvailableMotions(currentStage);

    const value = useMemo(
        () => ({ state, isLoading, dispatch, currentStage, currentSpeaker, isQuorumMet, availableMotions, updateLocal }),
        [state, isLoading, dispatch, currentStage, currentSpeaker, isQuorumMet, availableMotions, updateLocal],
    );

    return <DebateCtx.Provider value={value}>{children}</DebateCtx.Provider>;
}

export function useDebateContext() {
    const ctx = useContext(DebateCtx);
    if (!ctx) throw new Error('useDebateContext must be used within DebateProvider');
    return ctx;
}
