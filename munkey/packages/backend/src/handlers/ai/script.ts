import { createHandler, jsonResponse } from '../handler-factory';
import { roleGuard, tierGate } from '../../middleware';
import { AIService } from '../../services/ai-service';

const service = new AIService();

export const handler = createHandler(async (event) => {
    const body = event.body as unknown as { stage: string; topic: string };
    const script = await service.generateChairScript(body.stage, body.topic);
    return jsonResponse(200, { script });
}).use(roleGuard(['chair'])).use(tierGate(['paid', 'premium']));
