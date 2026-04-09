import { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/client';
import Navbar from '@/components/common/Navbar';
import type { Conference } from '@munkey/shared';

export default function CreateConferencePage() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [tier, setTier] = useState<'free' | 'paid' | 'premium'>('free');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const conf = await apiClient.post<Conference>('/api/conferences', { name, description, startDate, endDate, tier });
            navigate(`/conference/${conf.conferenceId}`);
        } catch (err: any) {
            setError(err.message ?? 'Failed to create conference');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Navbar />
            <Container maxWidth="sm" sx={{ mt: 4 }}>
                <Paper sx={{ p: 4 }}>
                    <Typography variant="h5" gutterBottom>Create Conference</Typography>
                    {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
                    <Box component="form" onSubmit={handleSubmit} data-testid="conference-create-form">
                        <TextField fullWidth size="small" label="Conference Name" value={name} onChange={(e) => setName(e.target.value)} required sx={{ mb: 2 }} data-testid="conference-name-input" />
                        <TextField fullWidth size="small" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} multiline rows={2} sx={{ mb: 2 }} />
                        <TextField fullWidth size="small" label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required InputLabelProps={{ shrink: true }} sx={{ mb: 2 }} />
                        <TextField fullWidth size="small" label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required InputLabelProps={{ shrink: true }} sx={{ mb: 2 }} />
                        <TextField fullWidth size="small" select label="Tier" value={tier} onChange={(e) => setTier(e.target.value as any)} sx={{ mb: 3 }}>
                            <MenuItem value="free">Free</MenuItem>
                            <MenuItem value="paid">Paid</MenuItem>
                            <MenuItem value="premium">Premium</MenuItem>
                        </TextField>
                        <Button fullWidth type="submit" variant="contained" color="secondary" disabled={loading} data-testid="conference-submit-button">
                            {loading ? 'Creating...' : 'Create Conference'}
                        </Button>
                    </Box>
                </Paper>
            </Container>
        </>
    );
}
