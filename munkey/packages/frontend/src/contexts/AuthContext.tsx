import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from 'react';
import type { User, Tier } from '@munkey/shared';
import { apiClient } from '@/api/client';

interface AuthContextValue {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    tier: Tier;
    login: (provider: 'google' | 'email', credentials?: { email: string; password: string }) => Promise<void>;
    logout: () => Promise<void>;
    refreshToken: () => Promise<void>;
}

const AuthCtx = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [tier, setTier] = useState<Tier>('free');

    const login = useCallback(async (provider: 'google' | 'email', credentials?: { email: string; password: string }) => {
        setIsLoading(true);
        try {
            if (provider === 'google') {
                // Redirect to Cognito hosted UI
                window.location.href = `https://${import.meta.env.VITE_COGNITO_DOMAIN}/oauth2/authorize?response_type=code&client_id=${import.meta.env.VITE_COGNITO_CLIENT_ID}&redirect_uri=${window.location.origin}/callback&identity_provider=Google`;
                return;
            }
            const result = await apiClient.post<{ user: User; tier: Tier; accessToken?: string }>('/api/auth/login', credentials);
            if (result.accessToken) {
                sessionStorage.setItem('munkey-access-token', result.accessToken);
            }
            setUser(result.user);
            setTier(result.tier);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        sessionStorage.removeItem('munkey-access-token');
        setUser(null);
        setTier('free');
    }, []);

    const refreshToken = useCallback(async () => {
        // Token refresh handled by httpOnly cookie
    }, []);

    const value = useMemo(
        () => ({ user, isAuthenticated: !!user, isLoading, tier, login, logout, refreshToken }),
        [user, isLoading, tier, login, logout, refreshToken],
    );

    return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthCtx);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
