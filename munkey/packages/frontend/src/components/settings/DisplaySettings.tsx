import { Box, Typography, FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel, Stack, Paper } from '@mui/material';
import { useThemeContext } from '@/contexts/ThemeContext';
import type { ThemeName } from '@/theme/themes';

const themeOptions: { value: ThemeName; label: string }[] = [
    { value: 'diplomat', label: 'Diplomat (Navy & Gold)' },
    { value: 'ocean', label: 'Ocean' },
    { value: 'forest', label: 'Forest' },
    { value: 'slate', label: 'Slate' },
];

export default function DisplaySettings() {
    const { theme, setTheme, isProjectorMode, setProjectorMode, isGuidedMode, setGuidedMode } = useThemeContext();

    return (
        <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Display Settings</Typography>
            <Stack spacing={3}>
                <FormControl fullWidth size="small">
                    <InputLabel>Theme</InputLabel>
                    <Select value={theme} label="Theme" onChange={(e) => setTheme(e.target.value as ThemeName)} data-testid="settings-theme-select">
                        {themeOptions.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
                    </Select>
                </FormControl>
                <FormControlLabel
                    control={<Switch checked={isProjectorMode} onChange={(e) => setProjectorMode(e.target.checked)} />}
                    label="Projector Mode (larger fonts, high contrast)"
                    data-testid="settings-projector-toggle"
                />
                <FormControlLabel
                    control={<Switch checked={isGuidedMode} onChange={(e) => setGuidedMode(e.target.checked)} />}
                    label="Guided Mode (show inline help tooltips)"
                    data-testid="settings-guided-toggle"
                />
            </Stack>
        </Paper>
    );
}
