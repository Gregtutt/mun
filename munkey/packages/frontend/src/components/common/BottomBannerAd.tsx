import { Box, Typography } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Bottom banner ad shown only on free tier.
 * Placeholder — real ad integration would use Google AdSense or similar.
 */
export default function BottomBannerAd() {
    const { tier } = useAuth();
    if (tier !== 'free') return null;

    return (
        <Box
            sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                height: 60,
                bgcolor: 'grey.100',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderTop: 1,
                borderColor: 'divider',
                zIndex: 1200,
            }}
            role="complementary"
            aria-label="Advertisement"
        >
            <Typography variant="caption" color="text.secondary">
                Ad placeholder — Upgrade to remove ads
            </Typography>
        </Box>
    );
}
