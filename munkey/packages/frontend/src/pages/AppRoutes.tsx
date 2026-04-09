import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';

const LandingPage = lazy(() => import('./LandingPage'));
const LoginPage = lazy(() => import('./LoginPage'));
const RegisterPage = lazy(() => import('./RegisterPage'));
const JoinPage = lazy(() => import('./JoinPage'));
const UserDashboard = lazy(() => import('./UserDashboard'));
const ConferenceDashboard = lazy(() => import('./ConferenceDashboard'));
const CreateConferencePage = lazy(() => import('./CreateConferencePage'));
const ChairDashboard = lazy(() => import('./ChairDashboard'));
const DelegateView = lazy(() => import('./DelegateView'));
const ObserverView = lazy(() => import('./ObserverView'));
const SettingsPage = lazy(() => import('./SettingsPage'));
const NotFoundPage = lazy(() => import('./NotFoundPage'));

function Loading() {
    return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
            <CircularProgress />
        </Box>
    );
}

export default function AppRoutes() {
    return (
        <Suspense fallback={<Loading />}>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/join" element={<JoinPage />} />
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/conference/new/create" element={<CreateConferencePage />} />
                <Route path="/conference/:confId" element={<ConferenceDashboard />} />
                <Route path="/committee/:commId/chair" element={<ChairDashboard />} />
                <Route path="/committee/:commId/delegate" element={<DelegateView />} />
                <Route path="/committee/:commId/observer" element={<ObserverView />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Suspense>
    );
}
