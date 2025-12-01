import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../lib/supabase';
import { decryptKey } from '../lib/decryptKey';
import { createOpenRouterClient } from '../lib/openrouter';
import { createGeminiClient } from '../lib/gemini';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // 1. Auth Check
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: 'Missing authorization header' });
    }
    const token = authHeader.split(' ')[1];
    let userProfileId = null;
    try {
        const decoded: any = jwt.verify(token, JWT_SECRET);
        userProfileId = decoded.profile_id;
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    const { message, provider_id, model_id, chat_id } = req.body;

    if (!message || !provider_id || !model_id) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        // 2. Get Provider Details
        const { data: provider, error: providerError } = await supabase
            .from('providers')
            .select('*')
            .eq('id', provider_id)
            .single();

        if (providerError || !provider) {
            // Fallback for demo/testing if no provider in DB yet
            // In production, this should error out.
            // For now, let's assume OpenRouter if not found, using a hardcoded key? No, that's bad.
            // We will return error.
            return res.status(404).json({ error: 'Provider not found' });
        }

        const apiKey = decryptKey(provider.api_key_encrypted);

        // 3. Save User Message
        let currentChatId = chat_id;
        if (!currentChatId) {
            // Create new chat
            const { data: newChat, error: chatError } = await supabase
                .from('chats')
                .insert([{ profile_id: userProfileId, title: message.substring(0, 30) + '...', provider_id, model_id }])
                .select('id')
                .single();
            if (chatError) throw chatError;
            currentChatId = newChat.id;
        }

        await supabase.from('messages').insert([{
            chat_id: currentChatId,
            role: 'user',
            content: message
        }]);

        // 4. Stream Response
        // Note: Vercel Node.js functions don't support streaming easily with `res.write` in the same way as Edge.
        // But we can use `res.send` for non-streaming or try to stream.
        // For a robust implementation, we should use `ai` SDK's `streamText`.
        // But here we are manually handling it.

        // Let's use standard non-streaming for the first version to ensure stability, 
        // OR try to implement simple streaming.
        // Given "Rich Aesthetics" and "Streaming AI output" is a requirement, we MUST stream.

        // To stream in Vercel Node.js, we need to set headers and use `res.write`.
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        let fullResponse = '';

        if (provider.name.toLowerCase().includes('gemini')) {
            const gemini = createGeminiClient(apiKey);
            const model = gemini.getGenerativeModel({ model: model_id });
            const result = await model.generateContentStream(message);

            for await (const chunk of result.stream) {
                const chunkText = chunk.text();
                fullResponse += chunkText;
                res.write(`data: ${JSON.stringify({ content: chunkText, chat_id: currentChatId })}\n\n`);
            }
        } else {
            // Assume OpenAI compatible (OpenRouter, Groq, etc.)
            const openai = createOpenRouterClient(apiKey, provider.base_url);
            const stream = await openai.chat.completions.create({
                model: model_id,
                messages: [{ role: 'user', content: message }],
                stream: true,
            });

            for await (const chunk of stream) {
                const chunkText = chunk.choices[0]?.delta?.content || '';
                if (chunkText) {
                    fullResponse += chunkText;
                    res.write(`data: ${JSON.stringify({ content: chunkText, chat_id: currentChatId })}\n\n`);
                }
            }
        }

        // 5. Save Assistant Message
        await supabase.from('messages').insert([{
            chat_id: currentChatId,
            role: 'assistant',
            content: fullResponse
        }]);

        res.write('data: [DONE]\n\n');
        res.end();

    } catch (error: any) {
        console.error('Chat error:', error);
        // If headers already sent, we can't send JSON error
        if (!res.headersSent) {
            return res.status(500).json({ error: error.message });
        } else {
            res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
            res.end();
        }
    }
}
