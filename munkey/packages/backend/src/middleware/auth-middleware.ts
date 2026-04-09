import type { MiddlewareObj } from '@middy/core';
import type { APIGatewayProxyEvent } from 'aws-lambda';
import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { Role, Tier } from '@munkey/shared';
import { AuthError } from './errors';

export interface AuthContext {
    userId: string;
    email: string;
    role: Role;
    tier: Tier;
    sessionScoped?: boolean;
    delegateId?: string;
    committeeId?: string;
}

// Augment the event type to include auth context
declare module 'aws-lambda' {
    interface APIGatewayProxyEventBase<TAuthorizerContext> {
        auth?: AuthContext;
    }
}

const COGNITO_USER_POOL_ID = process.env.COGNITO_USER_POOL_ID!;
const COGNITO_REGION = process.env.AWS_REGION ?? 'us-east-1';

const client = jwksClient({
    jwksUri: `https://cognito-idp.${COGNITO_REGION}.amazonaws.com/${COGNITO_USER_POOL_ID}/.well-known/jwks.json`,
    cache: true,
    cacheMaxAge: 600000, // 10 min
});

function getKey(header: jwt.JwtHeader, callback: jwt.SigningKeyCallback): void {
    client.getSigningKey(header.kid, (err, key) => {
        if (err) return callback(err);
        callback(null, key?.getPublicKey());
    });
}

function verifyToken(token: string): Promise<jwt.JwtPayload> {
    return new Promise((resolve, reject) => {
        jwt.verify(token, getKey, { algorithms: ['RS256'] }, (err, decoded) => {
            if (err) return reject(err);
            resolve(decoded as jwt.JwtPayload);
        });
    });
}

export function authMiddleware(): MiddlewareObj<APIGatewayProxyEvent> {
    return {
        before: async (request) => {
            const authHeader = request.event.headers?.authorization ?? request.event.headers?.Authorization;
            if (!authHeader?.startsWith('Bearer ')) {
                throw new AuthError('Missing or invalid Authorization header');
            }

            const token = authHeader.slice(7);

            try {
                const claims = await verifyToken(token);
                request.event.auth = {
                    userId: claims.sub!,
                    email: claims.email as string,
                    role: (claims['custom:role'] as Role) ?? 'delegate',
                    tier: (claims['custom:tier'] as Tier) ?? 'free',
                };
            } catch {
                throw new AuthError('Invalid or expired token');
            }
        },
    };
}
