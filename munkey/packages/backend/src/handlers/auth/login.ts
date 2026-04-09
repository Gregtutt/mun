import { createHandler, jsonResponse } from '../handler-factory';

// Auth handlers are no-auth (public endpoints)
export const handler = createHandler(async (event) => {
    // Cognito handles actual authentication — this endpoint proxies the token exchange
    const body = event.body as unknown as { email: string; password: string };
    // In production, this calls Cognito InitiateAuth
    return jsonResponse(200, { message: 'Login handled by Cognito hosted UI' });
}, { noAuth: true });
