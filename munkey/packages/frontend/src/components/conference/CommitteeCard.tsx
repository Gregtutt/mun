import { Paper, Typography, Chip, Box, IconButton, Tooltip } from '@mui/material';
import { ContentCopy as CopyIcon } from '@mui/icons-material';
import type { Committee } from '@munkey/shared';
import { DEBATE_STAGE_LABELS } from '@munkey/shared';

interface Props {
    committee: Committee;
    onSelect: (id: string) => void;
}

export default function CommitteeCard({ committee, onSelect }: Props) {
    const copyPin = () => navigator.clipboard.writeText(committee.pin);

    return (
        <Paper
            sx={{ p: 3, cursor: 'pointer', '&:hover': { boxShadow: 3 } }}
            onClick={() => onSelect(committee.committeeId)}
        >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                <Box>
                    <Typography variant="h6" sx={{ fontSize: '1.05rem' }}>{committee.name}</Typography>
                    {committee.topic && <Typography variant="body2" color="text.secondary">{committee.topic}</Typography>}
                </Box>
                <Chip label={DEBATE_STAGE_LABELS[committee.currentStage]} size="small" />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip label={`PIN: ${committee.pin}`} size="small" variant="outlined" />
                <Tooltip title="Copy PIN">
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); copyPin(); }} aria-label="Copy PIN">
                        <CopyIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>
        </Paper>
    );
}
