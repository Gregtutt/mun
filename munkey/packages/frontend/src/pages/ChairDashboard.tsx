import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Grid, Paper, Box, Typography, Chip, Tabs, Tab } from '@mui/material';
import Navbar from '@/components/common/Navbar';
import DebateProvider from '@/components/debate/DebateProvider';
import StageIndicator from '@/components/common/StageIndicator';
import TimerSystem from '@/components/debate/TimerSystem';
import SpeakerQueue from '@/components/debate/SpeakerQueue';
import MotionsPanel from '@/components/debate/MotionsPanel';
import VotingModule from '@/components/debate/VotingModule';
import DebateLog from '@/components/log/DebateLog';
import ChairScriptScreen from '@/components/ai/ChairScriptScreen';
import { useDebateContext } from '@/contexts/DebateContext';

const mobileTabs = [
    { label: '🎤 GSL', key: 'gsl' },
    { label: '📋 Roll Call', key: 'rollcall' },
    { label: '⚖️ Motions', key: 'motions' },
    { label: '🗳️ Voting', key: 'voting' },
    { label: '✨ AI', key: 'ai' },
];

function ChairContent({ committeeId }: { committeeId: string }) {
    const { state, currentStage } = useDebateContext();
    const [mobileTab, setMobileTab] = useState(0);

    return (
        <Container sx={{ mt: 3, pb: 4 }}>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2, mb: 2 }}>
                    <Box>
                        <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
                            {state?.currentTopic ? `Committee — ${state.currentTopic}` : 'Chair Dashboard'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            Manage debate flow, speakers, motions, and voting
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip label="Live" size="small" sx={{ bgcolor: 'success.main', color: '#fff', fontWeight: 600 }} />
                        <Chip label="Delegates" variant="outlined" size="small" />
                    </Box>
                </Box>
                <StageIndicator stage={currentStage} topic={state?.currentTopic} />
            </Box>

            {/* Mobile tab navigation */}
            <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 2 }}>
                <Tabs
                    value={mobileTab}
                    onChange={(_, v) => setMobileTab(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    {mobileTabs.map((t) => <Tab key={t.key} label={t.label} />)}
                </Tabs>
            </Box>

            {/* Desktop 3-column grid */}
            <Grid container spacing={2.5}>
                {/* Column 1: Timers + Roll Call area */}
                <Grid item xs={12} md={4} sx={{ display: { xs: mobileTab === 0 || mobileTab === 1 ? 'block' : 'none', md: 'block' } }}>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        {state && <TimerSystem committeeId={committeeId} timerState={state.timerState} isChair />}
                    </Paper>
                    <Paper sx={{ p: 2.5 }}>
                        {state && <SpeakerQueue committeeId={committeeId} queue={state.speakerQueue} isChair />}
                    </Paper>
                </Grid>

                {/* Column 2: Speakers + Motions */}
                <Grid item xs={12} md={4} sx={{ display: { xs: mobileTab === 0 || mobileTab === 2 ? 'block' : 'none', md: 'block' } }}>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        <MotionsPanel committeeId={committeeId} isChair />
                    </Paper>
                    <Paper sx={{ p: 2.5 }}>
                        <VotingModule committeeId={committeeId} isChair />
                    </Paper>
                </Grid>

                {/* Column 3: AI + Log */}
                <Grid item xs={12} md={4} sx={{ display: { xs: mobileTab === 3 || mobileTab === 4 ? 'block' : 'none', md: 'block' } }}>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        <ChairScriptScreen committeeId={committeeId} />
                    </Paper>
                    <Paper sx={{ p: 2.5 }}>
                        <DebateLog committeeId={committeeId} />
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
}

export default function ChairDashboard() {
    const { commId } = useParams<{ commId: string }>();

    return (
        <>
            <Navbar />
            <DebateProvider committeeId={commId!}>
                <ChairContent committeeId={commId!} />
            </DebateProvider>
        </>
    );
}
