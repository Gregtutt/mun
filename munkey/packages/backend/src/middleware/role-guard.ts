import type { MiddlewareObj } from '@middy/core';
import type { APIGatewayProxyEvent } from 'aws-lambda';
import { Role } from '@munkey/shared';
import { ForbiddenError } from './errors';

/**
 * Middy middleware: verifies the caller has one of the required roles.
 */
export function roleGuard(allowedRoles: Role[]): MiddlewareObj<APIGatewayProxyEvent> {
    return {
        before: async (request) => {
            const role = request.event.auth?.role;
            if (!role || !allowedRoles.includes(role)) {
                throw new ForbiddenError(`Role '${role}' is not authorized for this action`);
            }
        },
    };
}
