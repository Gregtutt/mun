import { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/client';
import Navbar from '@/components/common/Navbar';

export default function RegisterPage() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await apiClient.post('/api/auth/register', { name, email, password });
            setSuccess(true);
        } catch (err: any) {
            setError(err.message ?? 'Registration failed');
        }
    };

    return (
        <>
            <Navbar />
            <Container maxWidth="xs" sx={{ mt: 8 }}>
                <Paper sx={{ p: 4 }}>
                    <Typography variant="h5" align="center" gutterBottom>Register</Typography>
                    {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
                    {success ? (
                        <Alert severity="success" sx={{ borderRadius: 2 }}>
                            Registration successful! <Button size="small" onClick={() => navigate('/login')}>Log in now</Button>
                        </Alert>
                    ) : (
                        <Box component="form" onSubmit={handleSubmit}>
                            <TextField fullWidth size="small" label="Name" value={name} onChange={(e) => setName(e.target.value)} required sx={{ mb: 2 }} />
                            <TextField fullWidth size="small" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required sx={{ mb: 2 }} />
                            <TextField fullWidth size="small" label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required helperText="Min 8 chars, uppercase, lowercase, digit" sx={{ mb: 2 }} />
                            <Button fullWidth type="submit" variant="contained" color="secondary" data-testid="register-form-submit-button">Register</Button>
                        </Box>
                    )}
                    <Typography variant="body2" align="center" sx={{ mt: 2 }}>
                        Already have an account?{' '}
                        <Button size="small" onClick={() => navigate('/login')}>Log In</Button>
                    </Typography>
                </Paper>
            </Container>
        </>
    );
}
