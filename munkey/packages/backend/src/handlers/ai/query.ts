import { createHandler, jsonResponse } from '../handler-factory';
import { tierGate } from '../../middleware';
import { AIService } from '../../services/ai-service';

const service = new AIService();

export const handler = createHandler(async (event) => {
    const body = event.body as unknown as { question: string; context?: string };
    const answer = await service.query(body.question, body.context);
    return jsonResponse(200, { answer });
}).use(tierGate(['paid', 'premium']));
