import { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box, Divider, Alert } from '@mui/material';
import { Google as GoogleIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/common/Navbar';

export default function LoginPage() {
    const { login, isLoading } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await login('email', { email, password });
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message ?? 'Login failed');
        }
    };

    return (
        <>
            <Navbar />
            <Container maxWidth="xs" sx={{ mt: 8 }}>
                <Paper sx={{ p: 4 }}>
                    <Typography variant="h5" align="center" gutterBottom>Log In</Typography>
                    {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}
                    <Button
                        fullWidth variant="outlined" startIcon={<GoogleIcon />}
                        onClick={() => login('google')}
                        data-testid="login-form-google-button"
                        sx={{ mb: 2 }}
                    >
                        Sign in with Google
                    </Button>
                    <Divider sx={{ mb: 2 }}>or</Divider>
                    <Box component="form" onSubmit={handleSubmit}>
                        <TextField
                            fullWidth size="small" label="Email" type="email" value={email}
                            onChange={(e) => setEmail(e.target.value)} required
                            inputProps={{ 'data-testid': 'login-form-email-input' }}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth size="small" label="Password" type="password" value={password}
                            onChange={(e) => setPassword(e.target.value)} required
                            inputProps={{ 'data-testid': 'login-form-password-input' }}
                            sx={{ mb: 2 }}
                        />
                        <Button
                            fullWidth type="submit" variant="contained" color="secondary" disabled={isLoading}
                            data-testid="login-form-submit-button"
                        >
                            Log In
                        </Button>
                    </Box>
                    <Typography variant="body2" align="center" sx={{ mt: 2 }}>
                        Don't have an account?{' '}
                        <Button size="small" onClick={() => navigate('/register')}>Register</Button>
                    </Typography>
                </Paper>
            </Container>
        </>
    );
}
