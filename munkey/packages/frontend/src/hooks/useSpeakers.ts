import { useCallback } from 'react';
import type { SpeakerQueueState } from '@munkey/shared';
import { apiClient } from '@/api/client';

export function useSpeakers(committeeId: string) {
    const add = useCallback(
        (delegateId: string) => apiClient.post(`/api/committees/${committeeId}/speakers`, { delegateId }),
        [committeeId],
    );

    const remove = useCallback(
        (delegateId: string) => apiClient.delete(`/api/committees/${committeeId}/speakers/${delegateId}`),
        [committeeId],
    );

    const next = useCallback(
        () => apiClient.post(`/api/committees/${committeeId}/speakers/next`),
        [committeeId],
    );

    const yieldFloor = useCallback(
        (yieldTo?: string) => apiClient.post(`/api/committees/${committeeId}/speakers/yield`, { yieldTo }),
        [committeeId],
    );

    const reorder = useCallback(
        (order: string[]) => apiClient.put(`/api/committees/${committeeId}/speakers/reorder`, { order }),
        [committeeId],
    );

    return { add, remove, next, yieldFloor, reorder };
}
