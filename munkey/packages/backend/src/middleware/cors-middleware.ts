import type { MiddlewareObj } from '@middy/core';
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? '*').split(',');

/**
 * Middy middleware: sets CORS headers on the response.
 */
export function corsMiddleware(): MiddlewareObj<APIGatewayProxyEvent, APIGatewayProxyResult> {
    return {
        after: async (request) => {
            const origin = request.event.headers?.origin ?? request.event.headers?.Origin ?? '';
            const allowedOrigin = ALLOWED_ORIGINS.includes('*') ? '*' : (ALLOWED_ORIGINS.includes(origin) ? origin : '');

            if (request.response) {
                request.response.headers = {
                    ...request.response.headers,
                    'Access-Control-Allow-Origin': allowedOrigin,
                    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
                };
            }
        },
    };
}
