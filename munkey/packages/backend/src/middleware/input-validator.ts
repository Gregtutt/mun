import type { MiddlewareObj } from '@middy/core';
import type { APIGatewayProxyEvent } from 'aws-lambda';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from './errors';

/**
 * Middy middleware: validates request body against a Zod schema.
 * Attaches parsed body to event.body (replacing raw string).
 */
export function inputValidator(schema: ZodSchema): MiddlewareObj<APIGatewayProxyEvent> {
    return {
        before: async (request) => {
            try {
                const parsed = schema.parse(request.event.body);
                (request.event as unknown as Record<string, unknown>).body = parsed;
            } catch (err) {
                if (err instanceof ZodError) {
                    throw new ValidationError('Invalid request body', err.errors);
                }
                throw err;
            }
        },
    };
}
