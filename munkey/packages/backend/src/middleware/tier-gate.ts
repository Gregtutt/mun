import type { MiddlewareObj } from '@middy/core';
import type { APIGatewayProxyEvent } from 'aws-lambda';
import { Tier } from '@munkey/shared';
import { ForbiddenError } from './errors';

/**
 * Middy middleware: checks that the caller's tier is in the allowed list.
 * Backend is the authoritative gate — even if frontend is bypassed.
 */
export function tierGate(allowedTiers: Tier[]): MiddlewareObj<APIGatewayProxyEvent> {
    return {
        before: async (request) => {
            const tier = request.event.auth?.tier ?? 'free';
            if (!allowedTiers.includes(tier)) {
                throw new ForbiddenError('Upgrade required to access this feature', {
                    currentTier: tier,
                    requiredTiers: allowedTiers,
                });
            }
        },
    };
}
