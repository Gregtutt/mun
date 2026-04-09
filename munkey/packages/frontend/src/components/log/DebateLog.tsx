import { useState, useEffect } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Chip, Tabs, Tab, Button } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { LogEvent } from '@munkey/shared';
import { apiClient } from '@/api/client';

interface Props {
    committeeId: string;
}

export default function DebateLog({ committeeId }: Props) {
    const [events, setEvents] = useState<LogEvent[]>([]);
    const [analytics, setAnalytics] = useState<{ byType: Record<string, number> } | null>(null);
    const [tab, setTab] = useState(0);

    useEffect(() => {
        apiClient.get<{ events: LogEvent[] }>(`/api/committees/${committeeId}/log`).then((d) => setEvents(d.events));
        apiClient.get<{ byType: Record<string, number> }>(`/api/committees/${committeeId}/analytics`).then(setAnalytics);
    }, [committeeId]);

    const chartData = analytics ? Object.entries(analytics.byType).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value })) : [];

    const exportPdf = async () => {
        const res = await apiClient.post<{ downloadUrl: string }>(`/api/committees/${committeeId}/export/pdf`);
        window.open(res.downloadUrl, '_blank');
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">📝 Debate Log</Typography>
                <Button variant="outlined" size="small" onClick={exportPdf} data-testid="debate-log-export-button">Export PDF</Button>
            </Box>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label="Timeline" />
                <Tab label="Analytics" />
            </Tabs>
            {tab === 0 && (
                <List data-testid="debate-log-list" dense>
                    {events.map((e, i) => (
                        <ListItem
                            key={i}
                            sx={{ borderRadius: 2, mb: 0.5, bgcolor: 'action.hover' }}
                        >
                            <ListItemText
                                primary={e.description}
                                secondary={new Date(e.timestamp).toLocaleTimeString()}
                                primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                                secondaryTypographyProps={{ variant: 'caption' }}
                            />
                            <Chip label={e.type.replace(/_/g, ' ')} size="small" variant="outlined" sx={{ textTransform: 'capitalize' }} />
                        </ListItem>
                    ))}
                </List>
            )}
            {tab === 1 && chartData.length > 0 && (
                <ResponsiveContainer width="100%" height={250} data-testid="debate-log-analytics">
                    <BarChart data={chartData}>
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#D4A843" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </Box>
    );
}
