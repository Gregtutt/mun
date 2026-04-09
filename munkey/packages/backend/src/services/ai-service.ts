import { BedrockAgentRuntimeClient, RetrieveAndGenerateCommand } from '@aws-sdk/client-bedrock-agent-runtime';

const bedrockClient = new BedrockAgentRuntimeClient({});
const KNOWLEDGE_BASE_ID = process.env.BEDROCK_KNOWLEDGE_BASE_ID ?? '';

export class AIService {
    async query(prompt: string, context?: string): Promise<string> {
        const input = context ? `Context: ${context}\n\nQuestion: ${prompt}` : prompt;

        const response = await bedrockClient.send(new RetrieveAndGenerateCommand({
            input: { text: input },
            retrieveAndGenerateConfiguration: {
                type: 'KNOWLEDGE_BASE',
                knowledgeBaseConfiguration: {
                    knowledgeBaseId: KNOWLEDGE_BASE_ID,
                    modelArn: 'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0',
                },
            },
        }));

        return response.output?.text ?? 'No response generated.';
    }

    async generateChairScript(stage: string, topic: string): Promise<string> {
        const prompt = `Generate a chair script for a Model United Nations committee. Current stage: ${stage}. Topic: ${topic}. Include formal parliamentary language, procedural steps, and suggested phrases the chair should use.`;
        return this.query(prompt);
    }
}
