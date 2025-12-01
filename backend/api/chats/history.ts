import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../../lib/supabase';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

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

    const { chatId } = req.query;

    if (!chatId) {
        return res.status(400).json({ error: 'Chat ID is required' });
    }

    try {
        // Verify ownership
        const { data: chat, error: chatError } = await supabase
            .from('chats')
            .select('profile_id')
            .eq('id', chatId)
            .single();

        if (chatError || !chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }

        if (chat.profile_id !== userProfileId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const { data: messages, error: messagesError } = await supabase
            .from('messages')
            .select('*')
            .eq('chat_id', chatId)
            .order('created_at', { ascending: true });

        if (messagesError) throw messagesError;

        return res.status(200).json(messages);
    } catch (error: any) {
        console.error('Error fetching messages:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
