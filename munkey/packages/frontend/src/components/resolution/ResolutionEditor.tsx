import { useState, useCallback } from 'react';
import { Box, Typography, TextField, Button, Stack, Alert, Paper, IconButton } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import type { ResolutionContent, ValidationResult } from '@munkey/shared';
import { validateResolution } from '@munkey/shared';
import { apiClient } from '@/api/client';

interface Props {
    committeeId: string;
    resolutionId?: string;
    initialContent?: ResolutionContent;
}

const emptyContent: ResolutionContent = {
    committeeName: '',
    topic: '',
    sponsors: [],
    signatories: [],
    preambulatoryClause: [],
    operativeClauses: [],
};

export default function ResolutionEditor({ committeeId, resolutionId, initialContent }: Props) {
    const [content, setContent] = useState<ResolutionContent>(initialContent ?? emptyContent);
    const [validation, setValidation] = useState<ValidationResult | null>(null);
    const [saving, setSaving] = useState(false);

    const validate = useCallback(() => {
        const result = validateResolution(content);
        setValidation(result);
        return result;
    }, [content]);

    const save = async () => {
        setSaving(true);
        try {
            if (resolutionId) {
                await apiClient.put(`/api/resolutions/${resolutionId}`, { content });
            } else {
                await apiClient.post(`/api/committees/${committeeId}/resolutions`, { content, authorDelegateId: '' });
            }
        } finally {
            setSaving(false);
        }
    };

    const addPreambulatory = () => setContent((c) => ({
        ...c,
        preambulatoryClause: [...c.preambulatoryClause, { text: '' }],
    }));

    const addOperative = () => setContent((c) => ({
        ...c,
        operativeClauses: [...c.operativeClauses, { number: c.operativeClauses.length + 1, text: '' }],
    }));

    const updatePreambulatory = (i: number, text: string) => setContent((c) => {
        const clauses = [...c.preambulatoryClause];
        clauses[i] = { text };
        return { ...c, preambulatoryClause: clauses };
    });

    const updateOperative = (i: number, text: string) => setContent((c) => {
        const clauses = [...c.operativeClauses];
        clauses[i] = { ...clauses[i], text };
        return { ...c, operativeClauses: clauses };
    });

    return (
        <Box data-testid="resolution-editor">
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>📄 Resolution Editor</Typography>

            {validation && !validation.valid && (
                <Alert severity="error" sx={{ my: 1, borderRadius: 2 }} data-testid="resolution-error-list">
                    {validation.errors.map((e, i) => <div key={i}>{e.section}: {e.message}</div>)}
                </Alert>
            )}
            {validation?.warnings.length ? (
                <Alert severity="warning" sx={{ my: 1, borderRadius: 2 }}>
                    {validation.warnings.map((w, i) => <div key={i}>{w.message}</div>)}
                </Alert>
            ) : null}

            <Stack spacing={2} sx={{ mt: 1 }}>
                <TextField size="small" label="Committee Name" value={content.committeeName} onChange={(e) => setContent((c) => ({ ...c, committeeName: e.target.value }))} fullWidth data-testid="resolution-committee-input" />
                <TextField size="small" label="Topic" value={content.topic} onChange={(e) => setContent((c) => ({ ...c, topic: e.target.value }))} fullWidth data-testid="resolution-topic-input" />
                <TextField size="small" label="Sponsors (comma-separated)" value={content.sponsors.join(', ')} onChange={(e) => setContent((c) => ({ ...c, sponsors: e.target.value.split(',').map((s) => s.trim()) }))} fullWidth data-testid="resolution-sponsors-input" />
                <TextField size="small" label="Signatories (comma-separated)" value={content.signatories.join(', ')} onChange={(e) => setContent((c) => ({ ...c, signatories: e.target.value.split(',').map((s) => s.trim()) }))} fullWidth />

                <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }} data-testid="resolution-preambulatory-editor">
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" fontWeight={600}>Preambulatory Clauses</Typography>
                        <IconButton size="small" onClick={addPreambulatory} aria-label="Add preambulatory clause"><AddIcon fontSize="small" /></IconButton>
                    </Box>
                    {content.preambulatoryClause.map((c, i) => (
                        <TextField key={i} fullWidth size="small" multiline value={c.text} onChange={(e) => updatePreambulatory(i, e.target.value)} placeholder={`Preambulatory clause ${i + 1}`} sx={{ mt: 1 }} />
                    ))}
                </Box>

                <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }} data-testid="resolution-operative-editor">
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" fontWeight={600}>Operative Clauses</Typography>
                        <IconButton size="small" onClick={addOperative} aria-label="Add operative clause"><AddIcon fontSize="small" /></IconButton>
                    </Box>
                    {content.operativeClauses.map((c, i) => (
                        <TextField key={i} fullWidth size="small" multiline value={c.text} onChange={(e) => updateOperative(i, e.target.value)} placeholder={`${i + 1}. Operative clause`} sx={{ mt: 1 }} />
                    ))}
                </Box>
            </Stack>

            <Stack direction="row" spacing={1.5} sx={{ mt: 2.5 }}>
                <Button variant="outlined" size="small" onClick={validate} data-testid="resolution-validate-button">Validate</Button>
                <Button variant="contained" color="secondary" size="small" onClick={save} disabled={saving} data-testid="resolution-submit-button">Save Draft</Button>
            </Stack>
        </Box>
    );
}
