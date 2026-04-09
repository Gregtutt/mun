import { useParams } from 'react-router-dom';
import { Container, Grid, Paper, Box, Typography, Chip } from '@mui/material';
import Navbar from '@/components/common/Navbar';
import BottomBannerAd from '@/components/common/BottomBannerAd';
import DebateProvider from '@/components/debate/DebateProvider';
import StageIndicator from '@/components/common/StageIndicator';
import TimerSystem from '@/components/debate/TimerSystem';
import SpeakerQueue from '@/components/debate/SpeakerQueue';
import MotionsPanel from '@/components/debate/MotionsPanel';
import VotingModule from '@/components/debate/VotingModule';
import ResolutionEditor from '@/components/resolution/ResolutionEditor';
import AIAssistant from '@/components/ai/AIAssistant';
import { useDebateContext } from '@/contexts/DebateContext';

function DelegateContent({ committeeId }: { committeeId: string }) {
    const { state, currentStage } = useDebateContext();

    return (
        <Container maxWidth="lg" sx={{ mt: 3, pb: 8 }}>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                    <Box>
                        <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>Delegate View</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {state?.currentTopic ?? 'Committee Session'}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip
                            label="🏳️ Your Country"
                            sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', fontWeight: 600 }}
                            size="small"
                        />
                        <StageIndicator stage={currentStage} />
                    </Box>
                </Box>
            </Box>

            <Grid container spacing={2.5}>
                {/* Left column */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        {state && <TimerSystem committeeId={committeeId} timerState={state.timerState} isChair={false} />}
                    </Paper>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        {state && <SpeakerQueue committeeId={committeeId} queue={state.speakerQueue} isChair={false} />}
                    </Paper>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        <MotionsPanel committeeId={committeeId} isChair={false} />
                    </Paper>
                    <Paper sx={{ p: 2.5 }}>
                        <VotingModule committeeId={committeeId} isChair={false} />
                    </Paper>
                </Grid>

                {/* Right column */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2.5, mb: 2.5 }}>
                        <ResolutionEditor committeeId={committeeId} />
                    </Paper>
                    <Paper sx={{ p: 2.5 }}>
                        <AIAssistant committeeId={committeeId} />
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
}

export default function DelegateView() {
    const { commId } = useParams<{ commId: string }>();

    return (
        <>
            <Navbar />
            <DebateProvider committeeId={commId!}>
                <DelegateContent committeeId={commId!} />
            </DebateProvider>
            <BottomBannerAd />
        </>
    );
}
