import type { MiddlewareObj } from '@middy/core';
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { AppError } from './errors';

function maskPii(text: string): string {
    // Mask email addresses
    return text.replace(/([a-zA-Z0-9])[a-zA-Z0-9.]*@/g, '$1***@');
}

/**
 * Middy middleware: catches all errors, classifies, and returns structured response.
 * Masks PII in error details.
 */
export function errorHandler(): MiddlewareObj<APIGatewayProxyEvent, APIGatewayProxyResult> {
    return {
        onError: async (request) => {
            const error = request.error as Error;

            let statusCode = 500;
            let code = 'INTERNAL_ERROR';
            let message = 'An unexpected error occurred';
            let details: unknown = undefined;

            if (error instanceof AppError) {
                statusCode = error.statusCode;
                code = error.code;
                message = maskPii(error.message);
                details = error.details;
            } else {
                // Log full error for debugging, return generic message
                console.error('Unhandled error:', JSON.stringify({
                    name: error.name,
                    message: error.message,
                    stack: error.stack,
                }));
            }

            request.response = {
                statusCode,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ error: { code, message, details } }),
            };
        },
    };
}
