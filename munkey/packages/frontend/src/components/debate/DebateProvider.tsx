import type { ReactNode } from 'react';
import { RealTimeProvider } from '@/contexts/RealTimeContext';
import { DebateProvider as DebateCtxProvider } from '@/contexts/DebateContext';

interface Props {
    committeeId: string;
    children: ReactNode;
}

/**
 * Wraps children with RealTime + Debate context for a given committee.
 */
export default function DebateProvider({ committeeId, children }: Props) {
    return (
        <RealTimeProvider committeeId={committeeId}>
            <DebateCtxProvider committeeId={committeeId}>
                {children}
            </DebateCtxProvider>
        </RealTimeProvider>
    );
}
