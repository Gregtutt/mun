import { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/client';
import type { CommitteeJoinResult } from '@munkey/shared';
import Navbar from '@/components/common/Navbar';

export default function JoinPage() {
    const navigate = useNavigate();
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const result = await apiClient.post<CommitteeJoinResult>('/api/auth/join', { pin });
            navigate(`/committee/${result.committeeId}/delegate`);
        } catch (err: any) {
            setError(err.message ?? 'Invalid PIN');
        }
    };

    return (
        <>
            <Navbar />
            <Container maxWidth="xs" sx={{ mt: 8 }}>
                <Paper sx={{ p: 4 }}>
                    <Typography variant="h5" align="center" gutterBottom>Join Committee</Typography>
                    <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
                        Enter the 6-digit PIN provided by your chair
                    </Typography>
                    {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
                    <Box component="form" onSubmit={handleSubmit}>
                        <TextField
                            fullWidth label="Committee PIN" value={pin}
                            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            inputProps={{ maxLength: 6, pattern: '\\d{6}', inputMode: 'numeric', 'data-testid': 'join-form-pin-input' }}
                            required sx={{ mb: 2 }}
                            InputProps={{
                                sx: {
                                    fontFamily: '"Playfair Display", serif',
                                    fontSize: '1.5rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.15em',
                                    textAlign: 'center',
                                },
                            }}
                        />
                        <Button
                            fullWidth type="submit" variant="contained" color="secondary" disabled={pin.length !== 6}
                            data-testid="join-form-submit-button"
                        >
                            Join
                        </Button>
                    </Box>
                </Paper>
            </Container>
        </>
    );
}
