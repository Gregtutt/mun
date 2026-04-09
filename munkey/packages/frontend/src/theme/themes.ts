import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeName = 'diplomat' | 'ocean' | 'forest' | 'slate';

const palette = {
    diplomat: { primary: '#1E3A5F', primaryLight: '#2D5A8E', secondary: '#D4A843', secondaryLight: '#E0BE6A', background: '#F5F6F9', paper: '#FFFFFF', success: '#2D9F6F', warning: '#E89B0C', error: '#DC2626' },
    ocean: { primary: '#1A4B6E', primaryLight: '#2B6FA0', secondary: '#D4A843', secondaryLight: '#E0BE6A', background: '#F0F5FA', paper: '#FFFFFF', success: '#2D9F6F', warning: '#E89B0C', error: '#DC2626' },
    forest: { primary: '#1B4332', primaryLight: '#2D6A4F', secondary: '#D4A843', secondaryLight: '#E0BE6A', background: '#F2F7F4', paper: '#FFFFFF', success: '#2D9F6F', warning: '#E89B0C', error: '#DC2626' },
    slate: { primary: '#334155', primaryLight: '#475569', secondary: '#D4A843', secondaryLight: '#E0BE6A', background: '#F8FAFC', paper: '#FFFFFF', success: '#2D9F6F', warning: '#E89B0C', error: '#DC2626' },
};

function buildTheme(name: ThemeName): Theme {
    const p = palette[name];
    return createTheme({
        typography: {
            fontFamily: '"DM Sans", "Inter", sans-serif',
            h1: { fontFamily: '"Playfair Display", serif', fontWeight: 700 },
            h2: { fontFamily: '"Playfair Display", serif', fontWeight: 700 },
            h3: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
            h4: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
            h5: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
            h6: { fontFamily: '"Playfair Display", serif', fontWeight: 600 },
            subtitle1: { fontWeight: 500 },
            subtitle2: { fontWeight: 500, letterSpacing: '0.05em', fontSize: '0.75rem' },
            button: { fontWeight: 600 },
        },
        shape: { borderRadius: 10 },
        palette: {
            mode: 'light',
            primary: { main: p.primary, light: p.primaryLight, contrastText: '#F5E6C8' },
            secondary: { main: p.secondary, light: p.secondaryLight, contrastText: '#1E3A5F' },
            background: { default: p.background, paper: p.paper },
            success: { main: p.success, contrastText: '#FFFFFF' },
            warning: { main: p.warning, contrastText: '#1E3A5F' },
            error: { main: p.error, contrastText: '#FFFFFF' },
            text: { primary: '#1A2744', secondary: '#6B7A8D' },
            divider: '#E2E6EC',
        },
        shadows: [
            'none',
            '0 1px 3px rgba(26,39,68,0.06), 0 4px 12px rgba(26,39,68,0.04)',
            '0 2px 6px rgba(26,39,68,0.08), 0 6px 16px rgba(26,39,68,0.05)',
            '0 4px 16px rgba(26,39,68,0.08), 0 12px 40px rgba(26,39,68,0.06)',
            '0 4px 20px rgba(212,168,67,0.3)',
            ...Array(20).fill('0 4px 16px rgba(26,39,68,0.08), 0 12px 40px rgba(26,39,68,0.06)'),
        ] as Theme['shadows'],
        components: {
            MuiPaper: {
                defaultProps: { elevation: 1 },
                styleOverrides: { root: { borderRadius: 12, border: '1px solid #E2E6EC', backgroundImage: 'none' } },
            },
            MuiCard: {
                defaultProps: { elevation: 1 },
                styleOverrides: {
                    root: {
                        borderRadius: 12, border: '1px solid #E2E6EC', transition: 'box-shadow 0.2s ease',
                        '&:hover': { boxShadow: '0 4px 16px rgba(26,39,68,0.08), 0 12px 40px rgba(26,39,68,0.06)' },
                    },
                },
            },
            MuiButton: {
                styleOverrides: {
                    root: { borderRadius: 8, fontWeight: 600 },
                    containedSecondary: {
                        background: 'linear-gradient(135deg, #D4A843, #E0BE6A)', color: '#1E3A5F',
                        boxShadow: '0 4px 20px rgba(212,168,67,0.3)',
                        '&:hover': { background: 'linear-gradient(135deg, #C49A3A, #D4A843)' },
                    },
                },
            },
            MuiChip: { styleOverrides: { root: { fontWeight: 500, fontSize: '0.75rem' } } },
            MuiAppBar: {
                styleOverrides: {
                    root: { backdropFilter: 'blur(12px)', backgroundColor: 'rgba(255,255,255,0.8)', borderBottom: '1px solid #E2E6EC', color: '#1A2744' },
                },
            },
            MuiLinearProgress: { styleOverrides: { root: { borderRadius: 4, height: 8 } } },
        },
    });
}

export const themes: Record<ThemeName, Theme> = {
    diplomat: buildTheme('diplomat'),
    ocean: buildTheme('ocean'),
    forest: buildTheme('forest'),
    slate: buildTheme('slate'),
};
