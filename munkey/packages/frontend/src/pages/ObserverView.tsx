import { useParams } from 'react-router-dom';
import { Container, Grid, Paper, Box } from '@mui/material';
import Navbar from '@/components/common/Navbar';
import BottomBannerAd from '@/components/common/BottomBannerAd';
import DebateProvider from '@/components/debate/DebateProvider';
import StageIndicator from '@/components/common/StageIndicator';
import DebateLog from '@/components/log/DebateLog';
import ObserverPressView from '@/components/observer/ObserverPressView';
import { useDebateContext } from '@/contexts/DebateContext';

function ObserverContent({ committeeId }: { committeeId: string }) {
    const { currentStage, state } = useDebateContext();

    return (
        <Container sx={{ mt: 3, pb: 8 }}>
            <Box sx={{ mb: 3 }}>
                <StageIndicator stage={currentStage} topic={state?.currentTopic} />
            </Box>
            <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2.5 }}><DebateLog committeeId={committeeId} /></Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2.5 }}><ObserverPressView committeeId={committeeId} /></Paper>
                </Grid>
            </Grid>
        </Container>
    );
}

export default function ObserverView() {
    const { commId } = useParams<{ commId: string }>();

    return (
        <>
            <Navbar />
            <DebateProvider committeeId={commId!}>
                <ObserverContent committeeId={commId!} />
            </DebateProvider>
            <BottomBannerAd />
        </>
    );
}
