import { createContext, useContext, useState, useMemo, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { themes, type ThemeName } from '@/theme/themes';

interface ThemeContextValue {
    theme: ThemeName;
    setTheme: (t: ThemeName) => void;
    isProjectorMode: boolean;
    setProjectorMode: (v: boolean) => void;
    isGuidedMode: boolean;
    setGuidedMode: (v: boolean) => void;
}

const ThemeCtx = createContext<ThemeContextValue | null>(null);

export function ThemeContextProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<ThemeName>(
        () => (localStorage.getItem('munkey-theme') as ThemeName) || 'diplomat',
    );
    const [isProjectorMode, setProjectorMode] = useState(false);
    const [isGuidedMode, setGuidedMode] = useState(
        () => localStorage.getItem('munkey-guided') !== 'false',
    );

    const handleSetTheme = (t: ThemeName) => {
        setTheme(t);
        localStorage.setItem('munkey-theme', t);
    };

    const handleSetGuided = (v: boolean) => {
        setGuidedMode(v);
        localStorage.setItem('munkey-guided', String(v));
    };

    const value = useMemo(
        () => ({ theme, setTheme: handleSetTheme, isProjectorMode, setProjectorMode, isGuidedMode, setGuidedMode: handleSetGuided }),
        [theme, isProjectorMode, isGuidedMode],
    );

    return (
        <ThemeCtx.Provider value={value}>
            <ThemeProvider theme={themes[theme]}>{children}</ThemeProvider>
        </ThemeCtx.Provider>
    );
}

export function useThemeContext() {
    const ctx = useContext(ThemeCtx);
    if (!ctx) throw new Error('useThemeContext must be used within ThemeContextProvider');
    return ctx;
}
