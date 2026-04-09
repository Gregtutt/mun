import { useState, useEffect } from 'react';
import { Container, Typography, Grid, Button, Box, CircularProgress, Paper } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import type { Conference } from '@munkey/shared';
import { apiClient } from '@/api/client';
import Navbar from '@/components/common/Navbar';
import BottomBannerAd from '@/components/common/BottomBannerAd';

export default function UserDashboard() {
    const navigate = useNavigate();
    const [conferences, setConferences] = useState<Conference[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiClient.get<{ conferences: Conference[] }>('/api/conferences')
            .then((d) => setConferences(d.conferences))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 3, pb: 8 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                    <Box>
                        <Typography variant="h4">My Conferences</Typography>
                        <Typography variant="body2" color="text.secondary">Manage your MUN conferences</Typography>
                    </Box>
                    <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={() => navigate('/conference/new/create')}>
                        Create Conference
                    </Button>
                </Box>
                {loading ? (
                    <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
                ) : conferences.length === 0 ? (
                    <Paper sx={{ p: 6, textAlign: 'center' }}>
                        <Typography sx={{ fontSize: '2.5rem', mb: 1 }}>📋</Typography>
                        <Typography variant="h6" sx={{ mb: 1 }}>No conferences yet</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Create your first conference to get started.</Typography>
                        <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={() => navigate('/conference/new/create')}>
                            Create Conference
                        </Button>
                    </Paper>
                ) : (
                    <Grid container spacing={2.5}>
                        {conferences.map((c) => (
                            <Grid item xs={12} sm={6} md={4} key={c.conferenceId}>
                                <Paper
                                    sx={{ p: 3, cursor: 'pointer', '&:hover': { boxShadow: 3 } }}
                                    onClick={() => navigate(`/conference/${c.conferenceId}`)}
                                >
                                    <Typography variant="h6" sx={{ fontSize: '1.05rem' }}>{c.name}</Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {c.startDate} — {c.endDate}
                                    </Typography>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>
            <BottomBannerAd />
        </>
    );
}
