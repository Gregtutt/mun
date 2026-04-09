import { Container, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/common/Navbar';

export default function NotFoundPage() {
    const navigate = useNavigate();

    return (
        <>
            <Navbar />
            <Container sx={{ mt: 12, textAlign: 'center' }}>
                <Typography sx={{ fontSize: '4rem', mb: 1 }}>🔍</Typography>
                <Typography variant="h2" sx={{ color: 'text.secondary', mb: 1 }}>404</Typography>
                <Typography variant="h5" sx={{ mb: 3 }}>Page not found</Typography>
                <Button variant="contained" color="secondary" onClick={() => navigate('/')}>Go Home</Button>
            </Container>
        </>
    );
}
