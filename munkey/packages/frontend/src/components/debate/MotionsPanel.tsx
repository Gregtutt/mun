import { useState } from 'react';
import { Box, Typography, Button, Chip, TextField, Select, MenuItem, IconButton } from '@mui/material';
import { Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material';
import type { Motion, MotionType } from '@munkey/shared';
import { apiClient } from '@/api/client';
import { useDebateContext } from '@/contexts/DebateContext';

interface Props {
    committeeId: string;
    isChair: boolean;
}

export default function MotionsPanel({ committeeId, isChair }: Props) {
    const { availableMotions, state, updateLocal } = useDebateContext();
    const [selectedType, setSelectedType] = useState<MotionType | ''>('');
    const [topic, setTopic] = useState('');
    const [totalTime, setTotalTime] = useState(600);
    const [speakingTime, setSpeakingTime] = useState(60);

    const submitMotion = async () => {
        if (!selectedType) return;

        const newMotion: Motion = {
            motionId: `motion-${Date.now()}`,
            committeeId,
            delegateId: 'chair',
            countryName: 'Chair',
            type: selectedType,
            topic: topic || undefined,
            totalTimeSeconds: totalTime,
            speakingTimeSeconds: speakingTime,
            status: 'pending',
            requiresVote: false,
            majorityRule: 'simple',
            createdAt: new Date().toISOString(),
        };

        // Optimistic local update
        updateLocal((prev) => ({
            ...prev,
            activeMotions: [...prev.activeMotions, newMotion],
        }));

        setSelectedType('');
        setTopic('');

        // Fire-and-forget API
        apiClient.post(`/api/committees/${committeeId}/motions`, {
            type: selectedType, topic, totalTimeSeconds: totalTime, speakingTimeSeconds: speakingTime,
        }).catch(() => { });
    };

    const handleAction = (motionId: string, action: 'approve' | 'deny') => {
        // Optimistic local update
        updateLocal((prev) => ({
            ...prev,
            activeMotions: prev.activeMotions.map((m) =>
                m.motionId === motionId ? { ...m, status: action === 'approve' ? 'approved' : 'denied' } : m,
            ),
        }));

        apiClient.post(`/api/committees/${committeeId}/motions/${motionId}/${action}`).catch(() => { });
    };

    const motions = state?.activeMotions ?? [];
    const pending = motions.filter((m) => m.status === 'pending');
    const recent = motions.filter((m) => m.status !== 'pending').slice(-3);

    return (
        <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>⚖️ Motions on the Floor</Typography>

            {/* Submit form */}
            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Select
                    size="small" value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value as MotionType)}
                    displayEmpty sx={{ minWidth: 160 }}
                    data-testid="motion-type-select"
                >
                    <MenuItem value="" disabled>Select motion type</MenuItem>
                    {availableMotions.map((m) => <MenuItem key={m} value={m}>{m.replace(/_/g, ' ')}</MenuItem>)}
                </Select>
                <TextField size="small" placeholder="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
                <Button
                    variant="contained" size="small" onClick={submitMotion} disabled={!selectedType}
                    data-testid="motion-submit-button"
                >
                    Submit
                </Button>
            </Box>

            {/* Pending motions */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {pending.map((m) => (
                    <Box
                        key={m.motionId}
                        sx={{
                            p: 1.5,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'background.default',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <Box>
                                <Chip label={m.type.replace(/_/g, ' ')} variant="outlined" size="small" sx={{ mb: 0.5, textTransform: 'capitalize' }} />
                                <Typography variant="body2" fontWeight={500}>Proposed by {m.countryName}</Typography>
                                {m.topic && <Typography variant="caption" color="text.secondary">Topic: {m.topic}</Typography>}
                            </Box>
                            {isChair && m.status === 'pending' && (
                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleAction(m.motionId, 'approve')}
                                        data-testid="motion-approve-button"
                                        aria-label="Approve motion"
                                        sx={{ color: 'success.main', '&:hover': { bgcolor: 'rgba(45,159,111,0.08)' } }}
                                    >
                                        <CheckIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleAction(m.motionId, 'deny')}
                                        data-testid="motion-deny-button"
                                        aria-label="Deny motion"
                                        sx={{ color: 'error.main', '&:hover': { bgcolor: 'rgba(220,38,38,0.08)' } }}
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            )}
                        </Box>
                    </Box>
                ))}
                {pending.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                        No pending motions
                    </Typography>
                )}
            </Box>

            {/* Recent decisions */}
            {recent.length > 0 && (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>Recent</Typography>
                    {recent.map((m) => (
                        <Box key={m.motionId} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
                            <Chip
                                label={m.status === 'approved' ? '✅' : '❌'}
                                size="small"
                                sx={{ minWidth: 32 }}
                            />
                            <Typography variant="caption">{m.type.replace(/_/g, ' ')}{m.topic ? ` — ${m.topic}` : ''}</Typography>
                        </Box>
                    ))}
                </Box>
            )}
        </Box>
    );
}
