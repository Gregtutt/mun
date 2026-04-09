import { useState } from 'react';
import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { useDebateContext } from '@/contexts/DebateContext';
import { apiClient } from '@/api/client';
import UpgradePrompt from '@/components/common/UpgradePrompt';

interface Props {
    committeeId: string;
}

export default function ChairScriptScreen({ committeeId }: Props) {
    const { tier } = useAuth();
    const { currentStage, state } = useDebateContext();
    const [script, setScript] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (tier === 'free') return <UpgradePrompt feature="Chair Script AI" />;

    const generate = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.post<{ script: string }>(`/api/committees/${committeeId}/ai/script`, {
                stage: currentStage,
                topic: state?.currentTopic ?? '',
            });
            setScript(res.script);
        } catch (err: any) {
            setError(err.message ?? 'Script generation unavailable');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box data-testid="chair-script-panel">
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>📜 Chair Script</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Generate contextual parliamentary script for the current debate stage.
            </Typography>
            <Button variant="contained" size="small" onClick={generate} disabled={loading} data-testid="chair-script-refresh-button">
                {loading ? <CircularProgress size={18} /> : 'Generate Script'}
            </Button>
            {error && <Alert severity="warning" sx={{ mt: 2 }}>{error}</Alert>}
            {script && (
                <Box
                    sx={{
                        p: 2.5, mt: 2, borderRadius: 2,
                        bgcolor: 'action.hover',
                        fontFamily: '"Playfair Display", serif',
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Typography variant="body2" whiteSpace="pre-wrap" data-testid="chair-script-line">{script}</Typography>
                </Box>
            )}
        </Box>
    );
}
