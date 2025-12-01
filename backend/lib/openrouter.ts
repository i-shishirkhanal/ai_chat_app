import OpenAI from 'openai';

export const createOpenRouterClient = (apiKey: string, baseURL: string = 'https://openrouter.ai/api/v1') => {
    return new OpenAI({
        baseURL,
        apiKey: apiKey,
        defaultHeaders: {
            'HTTP-Referer': 'https://ai-chat-app.local', // Optional: for OpenRouter rankings
            'X-Title': 'Personal AI Chat App',
        },
    });
};
