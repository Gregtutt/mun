import { Tooltip, IconButton } from '@mui/material';
import { HelpOutline as HelpIcon } from '@mui/icons-material';
import { useThemeContext } from '@/contexts/ThemeContext';

interface Props {
    text: string;
    placement?: 'top' | 'bottom' | 'left' | 'right';
}

/**
 * Inline tooltip shown only when guided mode is enabled.
 * Dismissible via ThemeContext.setGuidedMode(false).
 */
export default function GuidedModeTooltip({ text, placement = 'top' }: Props) {
    const { isGuidedMode } = useThemeContext();
    if (!isGuidedMode) return null;

    return (
        <Tooltip title={text} placement={placement} arrow>
            <IconButton size="small" aria-label={text}>
                <HelpIcon fontSize="small" color="action" />
            </IconButton>
        </Tooltip>
    );
}
