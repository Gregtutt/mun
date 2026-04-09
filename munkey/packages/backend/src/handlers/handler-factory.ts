import middy from '@middy/core';
import httpJsonBodyParser from '@middy/http-json-body-parser';
import httpHeaderNormalizer from '@middy/http-header-normalizer';
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { authMiddleware, corsMiddleware, errorHandler } from '../middleware';

type HandlerFn = (event: APIGatewayProxyEvent) => Promise<APIGatewayProxyResult>;

/**
 * Wraps a handler with the standard Middy middleware stack.
 * Pattern 1: Middy Middleware Stack.
 */
export function createHandler(handler: HandlerFn, options?: { noAuth?: boolean }) {
    let chain = middy(handler)
        .use(httpJsonBodyParser())
        .use(httpHeaderNormalizer());

    if (!options?.noAuth) {
        chain = chain.use(authMiddleware());
    }

    return chain
        .use(corsMiddleware())
        .use(errorHandler());
}

/** Standard JSON response helper. */
export function jsonResponse(statusCode: number, body: unknown): APIGatewayProxyResult {
    return {
        statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    };
}
