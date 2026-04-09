import { Container, Typography } from '@mui/material';
import Navbar from '@/components/common/Navbar';
import DisplaySettings from '@/components/settings/DisplaySettings';

export default function SettingsPage() {
    return (
        <>
            <Navbar />
            <Container maxWidth="sm" sx={{ mt: 4 }}>
                <Typography variant="h4" gutterBottom>Settings</Typography>
                <DisplaySettings />
            </Container>
        </>
    );
}
