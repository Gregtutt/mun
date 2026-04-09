import { CssBaseline } from '@mui/material';
import { ThemeContextProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { I18nProvider } from '@/contexts/I18nContext';
import AppRoutes from '@/pages/AppRoutes';

export default function App() {
    return (
        <ThemeContextProvider>
            <CssBaseline />
            <I18nProvider>
                <AuthProvider>
                    <AppRoutes />
                </AuthProvider>
            </I18nProvider>
        </ThemeContextProvider>
    );
}
