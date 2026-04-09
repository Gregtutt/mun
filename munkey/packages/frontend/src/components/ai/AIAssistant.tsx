import { useState } from 'react';
import { Box, Typography, TextField, Button, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/api/client';
import UpgradePrompt from '@/components/common/UpgradePrompt';

interface Props {
    committeeId: string;
}

export default function AIAssistant({ committeeId }: Props) {
    const { tier } = useAuth();
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (tier === 'free') return <UpgradePrompt feature="AI Advisor" />;

    const ask = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.post<{ answer: string }>(`/api/committees/${committeeId}/ai/query`, { question });
            setAnswer(res.answer);
        } catch (err: any) {
            setError(err.message ?? 'AI service unavailable');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box data-testid="ai-assistant-panel">
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>✨ AI Advisor</Typography>
            {answer && (
                <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(212,168,67,0.04)', border: '1px solid rgba(212,168,67,0.2)', mb: 2 }}>
                    <Typography variant="body2" data-testid="ai-message-list">{answer}</Typography>
                </Box>
            )}
            {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}
            <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                    fullWidth size="small" placeholder="Ask about ROP..."
                    value={question} onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !loading && question && ask()}
                    data-testid="ai-input-field"
                />
                <Button
                    variant="contained" size="small" onClick={ask}
                    disabled={loading || !question}
                    data-testid="ai-send-button"
                >
                    {loading ? <CircularProgress size={18} /> : 'Ask'}
                </Button>
            </Box>
        </Box>
    );
}
