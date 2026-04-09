import { Navigate } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
    requiredRoles?: string[];
}

export default function RouteGuard({ children, requiredRoles }: Props) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    return <>{children}</>;
}
