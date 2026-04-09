import { Box, Typography, Button, Container, Grid, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/common/Navbar';

const features = [
    { icon: '⏱️', title: 'Dual Timers', desc: 'Speech and caucus timers synced in real-time across all participants.' },
    { icon: '📋', title: 'Roll Call & Quorum', desc: 'Automated attendance tracking with instant quorum calculation.' },
    { icon: '🎤', title: 'Speaker Management', desc: 'Dynamic speaker queues with yield options and auto-advance.' },
    { icon: '🗳️', title: 'Voting Procedures', desc: 'Roll call voting with majority enforcement and live results.' },
    { icon: '⚖️', title: 'Motion Engine', desc: 'Context-aware motions — only valid options shown at each stage.' },
    { icon: '✨', title: 'AI Advisor', desc: 'AI-powered ROP guidance for chairs and delegate assistance.' },
    { icon: '🌍', title: 'Multi-Committee', desc: 'Manage entire conferences with cross-committee dashboards.' },
    { icon: '📊', title: 'Analytics & Export', desc: 'Speaking time charts, participation analytics, and PDF export.' },
];

const roles = [
    { emoji: '👩‍💼', title: 'Admin / Organizer', desc: 'Create conferences, assign chairs, monitor all committees from one dashboard.' },
    { emoji: '🎓', title: 'Chair', desc: 'Run debate with timers, speaker queues, motion controls, and AI advisor.' },
    { emoji: '🌍', title: 'Delegate', desc: 'Participate in debate, submit motions, draft resolutions, and vote.' },
    { emoji: '📰', title: 'Observer / Press', desc: 'Follow proceedings live, submit articles, and send breaking news.' },
];

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <>
            <Navbar />

            {/* Hero */}
            <Box
                sx={{
                    background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                    py: { xs: 10, md: 16 },
                    textAlign: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
                    <Box
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            borderRadius: 99,
                            border: '1px solid rgba(212,168,67,0.3)',
                            bgcolor: 'rgba(212,168,67,0.1)',
                            px: 2,
                            py: 0.75,
                            mb: 3,
                        }}
                    >
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>✨ AI-Powered MUN Platform</Typography>
                    </Box>
                    <Typography
                        variant="h2"
                        sx={{
                            fontFamily: '"Playfair Display", serif',
                            fontWeight: 700,
                            color: 'primary.contrastText',
                            fontSize: { xs: '2rem', md: '3.5rem', lg: '4rem' },
                            lineHeight: 1.15,
                            maxWidth: 800,
                            mx: 'auto',
                        }}
                    >
                        Unlock the Future of{' '}
                        <Box component="span" sx={{ color: 'secondary.main' }}>Model UN</Box>
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{ mt: 3, color: 'rgba(255,255,255,0.8)', fontSize: { xs: '1rem', md: '1.2rem' }, maxWidth: 600, mx: 'auto' }}
                    >
                        The complete platform for managing MUN conferences — from roll call to resolution.
                        Real-time debate flow, AI guidance, and powerful chair tools.
                    </Typography>
                    <Box sx={{ mt: 5, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
                        <Button
                            variant="contained" color="secondary" size="large"
                            onClick={() => navigate('/register')}
                            sx={{ px: 4, fontSize: '1rem' }}
                        >
                            Get Started
                        </Button>
                        <Button
                            variant="outlined" size="large"
                            onClick={() => navigate('/join')}
                            sx={{ px: 4, fontSize: '1rem', color: 'rgba(255,255,255,0.9)', borderColor: 'rgba(255,255,255,0.3)', '&:hover': { borderColor: 'rgba(255,255,255,0.6)' } }}
                        >
                            Join a Committee
                        </Button>
                    </Box>
                </Container>
            </Box>

            {/* Features */}
            <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
                <Typography variant="h4" textAlign="center" sx={{ mb: 1 }}>Everything You Need</Typography>
                <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 6, maxWidth: 500, mx: 'auto' }}>
                    Built for chairs, delegates, and organizers — all in one platform.
                </Typography>
                <Grid container spacing={3}>
                    {features.map((f) => (
                        <Grid item xs={12} sm={6} md={3} key={f.title}>
                            <Paper sx={{ p: 3, height: '100%', textAlign: 'center' }}>
                                <Typography sx={{ fontSize: '2rem', mb: 1 }}>{f.icon}</Typography>
                                <Typography variant="h6" sx={{ fontSize: '1rem', mb: 0.5 }}>{f.title}</Typography>
                                <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {/* Roles */}
            <Box sx={{ bgcolor: 'action.hover', py: { xs: 6, md: 10 } }}>
                <Container maxWidth="lg">
                    <Typography variant="h4" textAlign="center" sx={{ mb: 6 }}>Built for Every Role</Typography>
                    <Grid container spacing={3}>
                        {roles.map((r) => (
                            <Grid item xs={12} sm={6} md={3} key={r.title}>
                                <Paper sx={{ p: 3, height: '100%', textAlign: 'center' }}>
                                    <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>{r.emoji}</Typography>
                                    <Typography variant="h6" sx={{ fontSize: '1rem', mb: 0.5 }}>{r.title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{r.desc}</Typography>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* Footer */}
            <Box sx={{ py: 4, textAlign: 'center', borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">
                    MUN-key — The modern platform for Model United Nations
                </Typography>
            </Box>
        </>
    );
}
