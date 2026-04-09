import { useState } from 'react';
import { Box, Typography, TextField, Button, Stack, Tabs, Tab, Alert } from '@mui/material';
import { apiClient } from '@/api/client';

interface Props {
    committeeId: string;
}

export default function ObserverPressView({ committeeId }: Props) {
    const [tab, setTab] = useState(0);
    const [headline, setHeadline] = useState('');
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const submitBreakingNews = async () => {
        await apiClient.post(`/api/committees/${committeeId}/press/breaking-news`, { headline, authorDelegateId: '' });
        setHeadline('');
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
    };

    const submitArticle = async () => {
        await apiClient.post(`/api/committees/${committeeId}/press/articles`, { title, content, authorDelegateId: '' });
        setTitle('');
        setContent('');
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
    };

    return (
        <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>📰 Press Corps</Typography>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label="Breaking News" />
                <Tab label="Article" />
            </Tabs>
            {submitted && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>Submitted for approval</Alert>}
            {tab === 0 && (
                <Stack spacing={2} data-testid="breaking-news-form">
                    <TextField fullWidth size="small" label="Breaking News Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
                    <Button variant="contained" color="secondary" size="small" onClick={submitBreakingNews} disabled={!headline} data-testid="breaking-news-submit-button">
                        Submit Breaking News
                    </Button>
                </Stack>
            )}
            {tab === 1 && (
                <Stack spacing={2} data-testid="press-article-form">
                    <TextField fullWidth size="small" label="Article Title" value={title} onChange={(e) => setTitle(e.target.value)} />
                    <TextField fullWidth size="small" multiline rows={5} label="Article Content" value={content} onChange={(e) => setContent(e.target.value)} />
                    <Button variant="contained" color="secondary" size="small" onClick={submitArticle} disabled={!title || !content} data-testid="press-submit-button">
                        Submit Article
                    </Button>
                </Stack>
            )}
        </Box>
    );
}
