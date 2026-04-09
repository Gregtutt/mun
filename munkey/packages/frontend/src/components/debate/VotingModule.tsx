import { useState } from 'react';
import {
    Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent,
    DialogActions, TextField, Select, MenuItem, LinearProgress,
} from '@mui/material';
import type { MajorityRule } from '@munkey/shared';
import { useVoting } from '@/hooks/useVoting';

interface Props {
    committeeId: string;
    delegateId?: string;
    isChair: boolean;
}

export default function VotingModule({ committeeId, delegateId, isChair }: Props) {
    const { activeVote, result, cast, close, initiate, setActiveVote, setResult } = useVoting(committeeId);
    const [initiateOpen, setInitiateOpen] = useState(false);
    const [voteTitle, setVoteTitle] = useState('');
    const [majorityRule, setMajorityRule] = useState<MajorityRule>('simple');

    const handleInitiate = async () => {
        if (!voteTitle.trim()) return;
        try {
            const vote = await initiate(
                { type: 'motion', id: `vote-${Date.now()}`, title: voteTitle.trim() },
                majorityRule,
            );
            if (vote) setActiveVote(vote);
        } catch { /* handled by API client */ }
        setVoteTitle('');
        setInitiateOpen(false);
    };

    const handleCast = async (choice: 'yes' | 'no' | 'abstain') => {
        if (!activeVote || !delegateId) return;
        try { await cast(activeVote.voteId, delegateId, choice); }
        catch { /* handled */ }
    };

    const handleClose = async () => {
        if (!activeVote) return;
        try {
            const res = await close(activeVote.voteId);
            if (res) { setResult(res); setActiveVote(null); }
        } catch { /* handled */ }
    };

    const totalVotes = result ? result.yes + result.no + result.abstain : 0;

    return (
        <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>🗳️ Voting</Typography>

            {/* No active vote */}
            {!activeVote && !result && (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        No active vote
                    </Typography>
                    {isChair && (
                        <Button
                            variant="contained" color="secondary" size="small"
                            onClick={() => setInitiateOpen(true)}
                            data-testid="voting-initiate-button"
                        >
                            Initiate Vote
                        </Button>
                    )}
                </Box>
            )}

            {/* Active vote */}
            {activeVote && !result && (
                <Box
                    data-testid="voting-active"
                    sx={{
                        p: 2, borderRadius: 2,
                        border: '1px solid', borderColor: 'rgba(212,168,67,0.3)',
                        bgcolor: 'rgba(212,168,67,0.04)',
                    }}
                >
                    <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>
                        {activeVote.subject.title}
                    </Typography>
                    <Chip
                        label={activeVote.majorityRule === 'two_thirds' ? '⅔ Majority' : 'Simple Majority'}
                        size="small" variant="outlined" sx={{ mb: 2 }}
                    />
                    {delegateId && (
                        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                            <Button variant="contained" color="success" size="small" onClick={() => handleCast('yes')} data-testid="vote-yes">Yes</Button>
                            <Button variant="contained" color="error" size="small" onClick={() => handleCast('no')} data-testid="vote-no">No</Button>
                            <Button variant="outlined" size="small" onClick={() => handleCast('abstain')} data-testid="vote-abstain">Abstain</Button>
                        </Box>
                    )}
                    {isChair && (
                        <Button variant="contained" color="secondary" size="small" fullWidth onClick={handleClose} data-testid="voting-close-button">
                            Close Voting
                        </Button>
                    )}
                </Box>
            )}

            {/* Vote result */}
            {result && (
                <Box
                    data-testid="voting-result"
                    sx={{
                        p: 2, borderRadius: 2, border: '1px solid',
                        borderColor: result.passed ? 'success.main' : 'error.main',
                        bgcolor: result.passed ? 'rgba(45,159,111,0.04)' : 'rgba(220,38,38,0.04)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                        <Typography variant="body2" fontWeight={600}>
                            {result.passed ? '✅ Motion Passed' : '❌ Motion Failed'}
                        </Typography>
                        <Chip
                            label={result.passed ? 'PASSED' : 'FAILED'} size="small"
                            sx={{ bgcolor: result.passed ? 'success.main' : 'error.main', color: '#fff', fontWeight: 600 }}
                        />
                    </Box>
                    {totalVotes > 0 && (
                        <Box sx={{ mb: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography variant="caption">Yes: {result.yes}</Typography>
                                <Typography variant="caption">No: {result.no}</Typography>
                                <Typography variant="caption">Abstain: {result.abstain}</Typography>
                            </Box>
                            <LinearProgress
                                variant="determinate" value={(result.yes / totalVotes) * 100}
                                sx={{ height: 8, borderRadius: 4, bgcolor: 'error.light', '& .MuiLinearProgress-bar': { bgcolor: 'success.main' } }}
                            />
                        </Box>
                    )}
                    <Button variant="outlined" size="small" fullWidth sx={{ mt: 1 }} onClick={() => setResult(null)}>
                        Dismiss
                    </Button>
                </Box>
            )}

            {/* Initiate dialog */}
            <Dialog open={initiateOpen} onClose={() => setInitiateOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Initiate Vote</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus fullWidth label="Vote Subject" value={voteTitle}
                        onChange={(e) => setVoteTitle(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleInitiate(); }}
                        placeholder="e.g. Motion to close debate" sx={{ mt: 1, mb: 2 }}
                    />
                    <Select fullWidth size="small" value={majorityRule} onChange={(e) => setMajorityRule(e.target.value as MajorityRule)}>
                        <MenuItem value="simple">Simple Majority (50%+1)</MenuItem>
                        <MenuItem value="two_thirds">Two-Thirds Majority</MenuItem>
                    </Select>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setInitiateOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={handleInitiate} disabled={!voteTitle.trim()}>Start Vote</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
