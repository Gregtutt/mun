import { Alert, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface Props {
    feature: string;
}

export default function UpgradePrompt({ feature }: Props) {
    const { t } = useTranslation();
    return (
        <Alert
            severity="info"
            action={<Button size="small" href="/settings">Upgrade</Button>}
        >
            {t('upgrade_required')}: {feature}
        </Alert>
    );
}
