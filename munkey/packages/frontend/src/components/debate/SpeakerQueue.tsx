import { useState } from 'react';
import { Box, Typography, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import { Delete as DeleteIcon, ArrowForward as NextIcon, KeyboardArrowUp, KeyboardArrowDown } from '@mui/icons-material';
import type { SpeakerQueueState, QueuedSpeaker } from '@munkey/shared';
import { useSpeakers } from '@/hooks/useSpeakers';
import { useDebateContext } from '@/contexts/DebateContext';

interface Props {
    committeeId: string;
    queue: SpeakerQueueState;
    isChair: boolean;
}

export default function SpeakerQueue({ committeeId, queue, isChair }: Props) {
    const { next, remove, add, reorder } = useSpeakers(committeeId);
    const { updateLocal } = useDebateContext();
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [countryName, setCountryName] = useState('');
    const currentSpeaker = queue.currentSpeakerIndex >= 0 ? queue.speakers[queue.currentSpeakerIndex] : null;

    const handleAddSpeaker = async () => {
        if (!countryName.trim()) return;
        const delegateId = `del-${Date.now()}`;
        const newSpeaker: QueuedSpeaker = {
            delegateId,
            countryName: countryName.trim(),
            addedAt: new Date().toISOString(),
        };

        // Optimistic local update
        updateLocal((prev) => ({
            ...prev,
            speakerQueue: {
                ...prev.speakerQueue,
                speakers: [...prev.speakerQueue.speakers, newSpeaker],
                currentSpeakerIndex: prev.speakerQueue.currentSpeakerIndex < 0 ? 0 : prev.speakerQueue.currentSpeakerIndex,
            },
        }));

        setCountryName('');
        setAddDialogOpen(false);

        // Fire-and-forget API
        add(delegateId).catch(() => { });
    };

    const handleNext = () => {
        updateLocal((prev) => {
            const nextIdx = prev.speakerQueue.currentSpeakerIndex + 1;
            return {
                ...prev,
                speakerQueue: {
                    ...prev.speakerQueue,
                    currentSpeakerIndex: nextIdx < prev.speakerQueue.speakers.length ? nextIdx : -1,
                },
            };
        });
        next().catch(() => { });
    };

    const handleRemove = (delegateId: string) => {
        updateLocal((prev) => {
            const speakers = prev.speakerQueue.speakers.filter((s) => s.delegateId !== delegateId);
            let idx = prev.speakerQueue.currentSpeakerIndex;
            const removedIdx = prev.speakerQueue.speakers.findIndex((s) => s.delegateId === delegateId);
            if (removedIdx < idx) idx--;
            if (idx >= speakers.length) idx = speakers.length - 1;
            return {
                ...prev,
                speakerQueue: { ...prev.speakerQueue, speakers, currentSpeakerIndex: idx },
            };
        });
        remove(delegateId).catch(() => { });
    };

    const handleMove = (index: number, direction: 'up' | 'down') => {
        const targetIdx = direction === 'up' ? index - 1 : index + 1;
        if (targetIdx < 0 || targetIdx >= queue.speakers.length) return;

        updateLocal((prev) => {
            const speakers = [...prev.speakerQueue.speakers];
            [speakers[index], speakers[targetIdx]] = [speakers[targetIdx], speakers[index]];
            let currentIdx = prev.speakerQueue.currentSpeakerIndex;
            if (currentIdx === index) currentIdx = targetIdx;
            else if (currentIdx === targetIdx) currentIdx = index;
            return {
                ...prev,
                speakerQueue: { ...prev.speakerQueue, speakers, currentSpeakerIndex: currentIdx },
            };
        });
        reorder(queue.speakers.map((s) => s.delegateId)).catch(() => { });
    };

    return (
        <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>🎤 Speaker Queue</Typography>

            {currentSpeaker && (
                <Box
                    data-testid="speaker-current"
                    sx={{
                        p: 2,
                        bgcolor: 'rgba(212,168,67,0.08)',
                        border: '1px solid',
                        borderColor: 'rgba(212,168,67,0.3)',
                        borderRadius: 2,
                        mb: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                            <Typography variant="body2" fontWeight={600}>{currentSpeaker.countryName}</Typography>
                            <Typography variant="caption" sx={{ color: 'secondary.main', fontWeight: 500 }}>Currently speaking</Typography>
                        </Box>
                        {isChair && (
                            <Button
                                size="small" variant="contained" color="secondary"
                                onClick={handleNext} data-testid="speaker-next-button"
                                startIcon={<NextIcon />}
                            >
                                Next
                            </Button>
                        )}
                    </Box>
                </Box>
            )}

            <Box data-testid="speaker-queue-list" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {queue.speakers.map((s, i) => {
                    const isCurrent = i === queue.currentSpeakerIndex;
                    return (
                        <Box
                            key={s.delegateId}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                px: 1.5,
                                py: 1,
                                borderRadius: 2,
                                bgcolor: isCurrent ? 'rgba(212,168,67,0.08)' : 'action.hover',
                                border: isCurrent ? '1px solid rgba(212,168,67,0.3)' : '1px solid transparent',
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ width: 20 }}>
                                    {i + 1}
                                </Typography>
                                <Typography variant="body2" fontWeight={500}>{s.countryName}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {isChair && (
                                    <>
                                        <IconButton size="small" onClick={() => handleMove(i, 'up')} disabled={i === 0} aria-label={`Move ${s.countryName} up`}>
                                            <KeyboardArrowUp fontSize="small" />
                                        </IconButton>
                                        <IconButton size="small" onClick={() => handleMove(i, 'down')} disabled={i === queue.speakers.length - 1} aria-label={`Move ${s.countryName} down`}>
                                            <KeyboardArrowDown fontSize="small" />
                                        </IconButton>
                                        <IconButton size="small" onClick={() => handleRemove(s.delegateId)} aria-label={`Remove ${s.countryName}`}>
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </>
                                )}
                            </Box>
                        </Box>
                    );
                })}
            </Box>

            <Button
                variant="outlined" size="small" fullWidth sx={{ mt: 2 }}
                data-testid="speaker-add-button"
                onClick={() => setAddDialogOpen(true)}
            >
                + Add Speaker
            </Button>

            <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Add Speaker</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus fullWidth label="Country Name" value={countryName}
                        onChange={(e) => setCountryName(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleAddSpeaker(); }}
                        placeholder="e.g. France, United States"
                        sx={{ mt: 1 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={handleAddSpeaker} disabled={!countryName.trim()}>
                        Add
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
