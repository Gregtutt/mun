import { Box, Typography, IconButton, LinearProgress } from '@mui/material';
import { PlayArrow, Pause, Replay, Add, Remove } from '@mui/icons-material';
import type { TimerState } from '@munkey/shared';
import { useTimer } from '@/hooks/useTimer';
import { apiClient } from '@/api/client';

interface Props {
    committeeId: string;
    timerState: TimerState;
    isChair: boolean;
}

function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
}

function TimerBlock({ label, emoji, timer, total, isChair, committeeId, timerKey }: {
    label: string; emoji: string;
    timer: ReturnType<typeof useTimer>;
    total: number; isChair: boolean;
    committeeId: string; timerKey: 'speech' | 'caucus';
}) {
    const pct = total > 0 ? (timer.remaining / total) * 100 : 0;
    const isLow = timer.remaining <= 10 && timer.remaining > 0;

    const handleAction = (action: string, adjustment?: number) => {
        // Optimistic local update first
        if (action === 'start') timer.start();
        else if (action === 'pause') timer.pause();
        else if (action === 'reset') timer.reset();
        else if (action === 'adjust' && adjustment) timer.adjust(adjustment);

        // Fire-and-forget API call (best-effort sync)
        apiClient.post(`/api/committees/${committeeId}/timer`, {
            action, timer: timerKey, adjustment,
        }).catch(() => { /* ignore — local state is source of truth */ });
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="subtitle2" color="text.secondary">{emoji} {label}</Typography>
                <Typography
                    sx={{
                        fontFamily: '"Playfair Display", serif',
                        fontSize: '1.5rem',
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        color: isLow ? 'error.main' : 'text.primary',
                    }}
                >
                    {formatTime(timer.remaining)}
                </Typography>
            </Box>
            <LinearProgress
                variant="determinate"
                value={pct}
                sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: 'action.hover',
                    '& .MuiLinearProgress-bar': {
                        bgcolor: isLow ? 'error.main' : 'secondary.main',
                        borderRadius: 4,
                        transition: 'width 0.25s linear, background-color 0.3s',
                    },
                }}
            />
            {isChair && (
                <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                    <IconButton
                        size="small"
                        onClick={() => handleAction(timer.isRunning ? 'pause' : 'start')}
                        data-testid={timer.isRunning ? 'timer-pause-button' : 'timer-start-button'}
                        aria-label={timer.isRunning ? `Pause ${label.toLowerCase()} timer` : `Start ${label.toLowerCase()} timer`}
                        sx={{ color: timer.isRunning ? 'warning.main' : 'success.main' }}
                    >
                        {timer.isRunning ? <Pause fontSize="small" /> : <PlayArrow fontSize="small" />}
                    </IconButton>
                    <IconButton size="small" onClick={() => handleAction('reset')} data-testid="timer-reset-button" aria-label={`Reset ${label.toLowerCase()} timer`}>
                        <Replay fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleAction('adjust', 15)} data-testid="timer-adjust-plus-15" aria-label="Add 15 seconds">
                        <Add fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleAction('adjust', -15)} data-testid="timer-adjust-minus-15" aria-label="Remove 15 seconds">
                        <Remove fontSize="small" />
                    </IconButton>
                </Box>
            )}
        </Box>
    );
}

export default function TimerSystem({ committeeId, timerState, isChair }: Props) {
    const speech = useTimer(timerState.speech);
    const caucus = useTimer(timerState.caucus);

    return (
        <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>⏱️ Timers</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TimerBlock
                    label="Speech Time" emoji=""
                    timer={speech}
                    total={timerState.speech?.durationSeconds ?? 90}
                    isChair={isChair} committeeId={committeeId} timerKey="speech"
                />
                <TimerBlock
                    label="Caucus Time" emoji=""
                    timer={caucus}
                    total={timerState.caucus?.durationSeconds ?? 600}
                    isChair={isChair} committeeId={committeeId} timerKey="caucus"
                />
            </Box>
        </Box>
    );
}
