import { Box, Chip } from '@mui/material';
import type { DebateStage } from '@munkey/shared';
import { DEBATE_STAGE_LABELS } from '@munkey/shared';

const STAGE_ORDER: DebateStage[] = ['roll_call', 'agenda_setting', 'gsl', 'moderated_caucus', 'unmoderated_caucus', 'voting'];

const stageIcons: Record<string, string> = {
    roll_call: '📋',
    agenda_setting: '📝',
    gsl: '🎤',
    moderated_caucus: '⏱️',
    unmoderated_caucus: '💬',
    voting: '🗳️',
    suspended: '⏸️',
    adjourned: '🔚',
};

interface Props {
    stage: DebateStage;
    topic?: string;
}

export default function StageIndicator({ stage, topic }: Props) {
    const currentIdx = STAGE_ORDER.indexOf(stage);

    return (
        <Box data-testid="debate-stage-indicator">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflowX: 'auto', pb: 1 }}>
                {STAGE_ORDER.map((s, i) => {
                    const isActive = s === stage;
                    const isCompleted = currentIdx > i;
                    return (
                        <Box key={s} sx={{ display: 'flex', alignItems: 'center' }}>
                            <Chip
                                label={`${stageIcons[s] ?? ''} ${DEBATE_STAGE_LABELS[s]}`}
                                size="small"
                                sx={{
                                    fontWeight: 500,
                                    whiteSpace: 'nowrap',
                                    bgcolor: isActive ? 'secondary.main' : isCompleted ? 'rgba(45,159,111,0.12)' : 'action.hover',
                                    color: isActive ? 'secondary.contrastText' : isCompleted ? 'success.main' : 'text.secondary',
                                    border: isActive ? '1px solid' : 'none',
                                    borderColor: isActive ? 'secondary.main' : undefined,
                                }}
                            />
                            {i < STAGE_ORDER.length - 1 && (
                                <Box sx={{ width: 16, height: 1, bgcolor: 'divider', mx: 0.5 }} />
                            )}
                        </Box>
                    );
                })}
            </Box>
            {topic && (
                <Chip
                    label={topic}
                    variant="outlined"
                    size="small"
                    data-testid="debate-current-topic"
                    sx={{ mt: 1 }}
                />
            )}
        </Box>
    );
}
