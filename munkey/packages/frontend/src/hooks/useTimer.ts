import { useState, useEffect, useRef, useCallback } from 'react';
import type { TimerInstance } from '@munkey/shared';

/**
 * Hybrid timer hook: manages timer state locally with optimistic updates.
 * Falls back to server timestamps when available via WebSocket sync.
 */
export function useTimer(serverTimer: TimerInstance | undefined) {
    const [localOverride, setLocalOverride] = useState<TimerInstance | null>(null);
    const [remaining, setRemaining] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval>>();

    // Use local override if set, otherwise use server timer
    const timer = localOverride ?? serverTimer;

    const sync = useCallback(() => {
        if (!timer) { setRemaining(0); return; }
        if (timer.status === 'idle') {
            setRemaining(timer.durationSeconds);
            return;
        }
        if (timer.status === 'paused') {
            setRemaining(timer.pausedRemainingSeconds ?? timer.durationSeconds);
            return;
        }
        if (timer.status === 'running' && timer.startedAt) {
            const elapsed = (Date.now() - new Date(timer.startedAt).getTime()) / 1000;
            const rem = Math.max(0, (timer.pausedRemainingSeconds ?? timer.durationSeconds) - elapsed);
            setRemaining(rem);
            if (rem <= 0) {
                // Timer expired — auto-pause
                setLocalOverride({
                    ...timer,
                    status: 'paused',
                    pausedRemainingSeconds: 0,
                    startedAt: undefined,
                });
            }
        }
    }, [timer]);

    useEffect(() => {
        sync();
        clearInterval(intervalRef.current);
        if (timer?.status === 'running') {
            intervalRef.current = setInterval(sync, 250);
        }
        return () => clearInterval(intervalRef.current);
    }, [timer, sync]);

    // If server timer updates (via WebSocket), clear local override
    useEffect(() => {
        if (serverTimer?.status === 'running' || serverTimer?.status === 'paused') {
            // Only clear if server actually pushed a meaningful update
            if (serverTimer.startedAt || serverTimer.pausedRemainingSeconds !== undefined) {
                setLocalOverride(null);
            }
        }
    }, [serverTimer?.status, serverTimer?.startedAt, serverTimer?.pausedRemainingSeconds]);

    const start = useCallback(() => {
        const currentRemaining = remaining > 0 ? remaining : (timer?.durationSeconds ?? 120);
        setLocalOverride({
            status: 'running',
            durationSeconds: timer?.durationSeconds ?? 120,
            startedAt: new Date().toISOString(),
            pausedRemainingSeconds: Math.ceil(currentRemaining),
        });
    }, [timer, remaining]);

    const pause = useCallback(() => {
        setLocalOverride({
            status: 'paused',
            durationSeconds: timer?.durationSeconds ?? 120,
            pausedRemainingSeconds: Math.ceil(remaining),
            startedAt: undefined,
        });
    }, [timer, remaining]);

    const reset = useCallback(() => {
        setLocalOverride({
            status: 'idle',
            durationSeconds: timer?.durationSeconds ?? 120,
            startedAt: undefined,
            pausedRemainingSeconds: undefined,
        });
    }, [timer]);

    const adjust = useCallback((seconds: number) => {
        const newRemaining = Math.max(0, remaining + seconds);
        if (timer?.status === 'running') {
            setLocalOverride({
                status: 'running',
                durationSeconds: timer.durationSeconds,
                startedAt: new Date().toISOString(),
                pausedRemainingSeconds: Math.ceil(newRemaining),
            });
        } else {
            setLocalOverride({
                status: timer?.status ?? 'idle',
                durationSeconds: timer?.durationSeconds ?? 120,
                pausedRemainingSeconds: Math.ceil(newRemaining),
                startedAt: undefined,
            });
        }
    }, [timer, remaining]);

    return {
        remaining: Math.ceil(remaining),
        isRunning: timer?.status === 'running',
        isPaused: timer?.status === 'paused',
        start,
        pause,
        reset,
        adjust,
    };
}
