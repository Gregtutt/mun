import { createHandler, jsonResponse } from '../handler-factory';

export const handler = createHandler(async (event) => {
    const body = event.body as unknown as { email: string; password: string; name: string };
    // In production, this calls Cognito SignUp
    return jsonResponse(201, { message: 'Registration handled by Cognito' });
}, { noAuth: true });
