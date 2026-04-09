import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Typography, Grid, Button, Box, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Paper, Chip } from '@mui/material';
import { Add as AddIcon, Settings as SettingsIcon } from '@mui/icons-material';
import type { Conference, Committee } from '@munkey/shared';
import { DEBATE_STAGE_LABELS } from '@munkey/shared';
import { apiClient } from '@/api/client';
import Navbar from '@/components/common/Navbar';

function StatCard({ icon, label, value }: { icon: string; label: string; value: string | number }) {
    return (
        <Paper sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '1.5rem' }}>{icon}</Typography>
                <Typography sx={{ fontFamily: '"Playfair Display", serif', fontSize: '1.5rem', fontWeight: 700 }}>{value}</Typography>
            </Box>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
        </Paper>
    );
}

export default function ConferenceDashboard() {
    const { confId } = useParams<{ confId: string }>();
    const navigate = useNavigate();
    const [conference, setConference] = useState<Conference | null>(null);
    const [committees, setCommittees] = useState<Committee[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [commName, setCommName] = useState('');
    const [commTopic, setCommTopic] = useState('');
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        apiClient.get<{ conference: Conference; committees: Committee[] }>(`/api/conferences/${confId}/dashboard`)
            .then((data) => { setConference(data.conference); setCommittees(data.committees ?? []); })
            .finally(() => setLoading(false));
    }, [confId]);

    const handleAddCommittee = async () => {
        if (!commName.trim()) return;
        setCreating(true);
        try {
            const committee = await apiClient.post<Committee>(`/api/conferences/${confId}/committees`, { name: commName, topic: commTopic });
            setCommittees((prev) => [...prev, committee]);
            setDialogOpen(false);
            setCommName('');
            setCommTopic('');
        } catch (err: any) {
            console.error('Failed to add committee:', err);
        } finally {
            setCreating(false);
        }
    };

    const [delegateCounts, setDelegateCounts] = useState<Record<string, number>>({});

    // Fetch delegate counts per committee
    useEffect(() => {
        if (committees.length === 0) return;
        committees.forEach((c) => {
            apiClient.get<unknown[]>(`/api/committees/${c.committeeId}/rollcall`)
                .then((data) => {
                    const count = Array.isArray(data) ? data.length : 0;
                    setDelegateCounts((prev) => ({ ...prev, [c.committeeId]: count }));
                })
                .catch(() => { });
        });
    }, [committees]);

    const totalDelegates = Object.values(delegateCounts).reduce((sum, n) => sum + n, 0);

    if (loading) return <Box display="flex" justifyContent="center" mt={8}><CircularProgress /></Box>;

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 3, pb: 4 }} data-testid="conference-dashboard-grid">
                {/* Header */}
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2, mb: 4 }}>
                    <Box>
                        <Typography variant="h4">{conference?.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Conference Dashboard — {committees.length} Committees, {totalDelegates} Delegates
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button variant="outlined" size="small" startIcon={<SettingsIcon />}>Settings</Button>
                        <Button
                            variant="contained" color="secondary" size="small" startIcon={<AddIcon />}
                            onClick={() => setDialogOpen(true)} data-testid="committee-add-button"
                        >
                            Add Committee
                        </Button>
                    </Box>
                </Box>

                {/* Stats */}
                <Grid container spacing={2} sx={{ mb: 4 }}>
                    <Grid item xs={6} md={3}><StatCard icon="📋" label="Committees" value={committees.length} /></Grid>
                    <Grid item xs={6} md={3}><StatCard icon="🌍" label="Delegates" value={totalDelegates} /></Grid>
                    <Grid item xs={6} md={3}><StatCard icon="🟢" label="Active Sessions" value={committees.filter((c) => !['suspended', 'adjourned'].includes(c.currentStage)).length} /></Grid>
                    <Grid item xs={6} md={3}><StatCard icon="📜" label="Resolutions" value="—" /></Grid>
                </Grid>

                {/* Committees */}
                <Typography variant="h5" sx={{ mb: 2 }}>Committees</Typography>
                {committees.length === 0 ? (
                    <Typography color="text.secondary">No committees yet. Add one to get started.</Typography>
                ) : (
                    <Grid container spacing={2.5}>
                        {committees.map((c) => (
                            <Grid item xs={12} md={6} key={c.committeeId}>
                                <Paper
                                    sx={{ p: 3, cursor: 'pointer', '&:hover': { boxShadow: 3 } }}
                                    onClick={() => navigate(`/committee/${c.committeeId}/chair`)}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                        <Box>
                                            <Typography variant="h6" sx={{ fontSize: '1.05rem' }}>{c.name}</Typography>
                                            <Typography variant="caption" color="text.secondary">PIN: {c.pin}</Typography>
                                        </Box>
                                        <Chip label={DEBATE_STAGE_LABELS[c.currentStage]} size="small" />
                                    </Box>
                                    {c.topic && (
                                        <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 1.5, mb: 2 }}>
                                            <Typography variant="caption" color="text.secondary">Topic</Typography>
                                            <Typography variant="body2" fontWeight={500}>{c.topic}</Typography>
                                        </Box>
                                    )}
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
                                        <Typography variant="caption">🌍 {delegateCounts[c.committeeId] ?? 0} delegates</Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* Join Methods */}
                {conference && (
                    <Paper sx={{ p: 3, mt: 4 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>Join Methods</Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 2.5, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">PIN Code</Typography>
                                    <Typography sx={{ fontFamily: '"Playfair Display", serif', fontSize: '1.75rem', fontWeight: 700, letterSpacing: '0.1em', mt: 0.5 }}>
                                        ---
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 2.5, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">Invite Link</Typography>
                                    <Typography variant="body2" sx={{ color: 'secondary.main', fontWeight: 500, mt: 0.5, wordBreak: 'break-all' }}>
                                        munkey.com/join/{conference.conferenceId}
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 2.5, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">QR Code</Typography>
                                    <Box sx={{ width: 64, height: 64, mx: 'auto', mt: 0.5, bgcolor: 'action.selected', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Typography sx={{ fontSize: '1.5rem' }}>📱</Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        </Grid>
                    </Paper>
                )}
            </Container>

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Add Committee</DialogTitle>
                <DialogContent>
                    <TextField autoFocus fullWidth label="Committee Name" value={commName} onChange={(e) => setCommName(e.target.value)} required sx={{ mt: 1, mb: 2 }} />
                    <TextField fullWidth label="Topic" value={commTopic} onChange={(e) => setCommTopic(e.target.value)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={handleAddCommittee} disabled={creating || !commName.trim()}>
                        {creating ? 'Creating...' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
