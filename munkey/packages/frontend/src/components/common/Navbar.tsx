import { AppBar, Toolbar, Typography, Button, Box, IconButton, Menu, MenuItem, Drawer, List, ListItem, ListItemButton, ListItemText, Divider } from '@mui/material';
import { Settings as SettingsIcon, Palette as PaletteIcon, Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useThemeContext } from '@/contexts/ThemeContext';
import type { ThemeName } from '@/theme/themes';
import { useTranslation } from 'react-i18next';

const themeOptions: { value: ThemeName; label: string }[] = [
    { value: 'diplomat', label: 'Diplomat (Navy & Gold)' },
    { value: 'ocean', label: 'Ocean' },
    { value: 'forest', label: 'Forest' },
    { value: 'slate', label: 'Slate' },
];

const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Settings', path: '/settings' },
];

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const { theme, setTheme } = useThemeContext();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <AppBar position="sticky" elevation={0}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Box
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
                    onClick={() => navigate('/')}
                    role="link"
                    aria-label="MUN-key home"
                >
                    <Typography
                        variant="h6"
                        sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, color: 'primary.main' }}
                    >
                        MUN-key
                    </Typography>
                </Box>

                {/* Desktop nav */}
                <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                    {navItems.map((item) => (
                        <Button
                            key={item.path}
                            size="small"
                            onClick={() => navigate(item.path)}
                            sx={{
                                color: location.pathname === item.path ? 'primary.main' : 'text.secondary',
                                bgcolor: location.pathname === item.path ? 'action.selected' : 'transparent',
                                borderRadius: 2,
                                px: 2,
                            }}
                        >
                            {item.label}
                        </Button>
                    ))}
                    <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} aria-label="Change theme" sx={{ ml: 1 }}>
                        <PaletteIcon fontSize="small" />
                    </IconButton>
                    <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
                        {themeOptions.map((t) => (
                            <MenuItem key={t.value} selected={t.value === theme} onClick={() => { setTheme(t.value); setAnchorEl(null); }}>
                                {t.label}
                            </MenuItem>
                        ))}
                    </Menu>
                    {isAuthenticated ? (
                        <>
                            <IconButton size="small" onClick={() => navigate('/settings')} aria-label="Settings">
                                <SettingsIcon fontSize="small" />
                            </IconButton>
                            <Button size="small" onClick={logout} sx={{ color: 'text.secondary' }}>{t('logout')}</Button>
                        </>
                    ) : (
                        <>
                            <Button size="small" onClick={() => navigate('/login')} sx={{ color: 'text.secondary' }}>{t('login')}</Button>
                            <Button
                                size="small"
                                variant="contained"
                                color="secondary"
                                onClick={() => navigate('/join')}
                                sx={{ ml: 1 }}
                            >
                                {t('join')}
                            </Button>
                        </>
                    )}
                </Box>

                {/* Mobile hamburger */}
                <IconButton
                    sx={{ display: { xs: 'flex', md: 'none' } }}
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open menu"
                >
                    <MenuIcon />
                </IconButton>
                <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)}>
                    <Box sx={{ width: 260, p: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="h6" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700 }}>
                                MUN-key
                            </Typography>
                            <IconButton onClick={() => setMobileOpen(false)} aria-label="Close menu"><CloseIcon /></IconButton>
                        </Box>
                        <Divider sx={{ mb: 1 }} />
                        <List>
                            {navItems.map((item) => (
                                <ListItem key={item.path} disablePadding>
                                    <ListItemButton
                                        selected={location.pathname === item.path}
                                        onClick={() => { navigate(item.path); setMobileOpen(false); }}
                                    >
                                        <ListItemText primary={item.label} />
                                    </ListItemButton>
                                </ListItem>
                            ))}
                        </List>
                        <Divider sx={{ my: 1 }} />
                        {isAuthenticated ? (
                            <Button fullWidth onClick={() => { logout(); setMobileOpen(false); }}>{t('logout')}</Button>
                        ) : (
                            <>
                                <Button fullWidth onClick={() => { navigate('/login'); setMobileOpen(false); }}>{t('login')}</Button>
                                <Button fullWidth variant="contained" color="secondary" sx={{ mt: 1 }} onClick={() => { navigate('/join'); setMobileOpen(false); }}>
                                    {t('join')}
                                </Button>
                            </>
                        )}
                    </Box>
                </Drawer>
            </Toolbar>
        </AppBar>
    );
}
