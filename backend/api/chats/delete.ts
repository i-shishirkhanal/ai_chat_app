import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../../lib/supabase';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'DELETE') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: 'Missing authorization header' });
    }
    const token = authHeader.split(' ')[1];
    let userProfileId = null;
    let isMaster = false;
    try {
        const decoded: any = jwt.verify(token, JWT_SECRET);
        userProfileId = decoded.profile_id;
        isMaster = decoded.is_master;
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    const id = req.body.id || req.query.id;

    if (!id) {
        return res.status(400).json({ error: 'Chat ID is required' });
    }

    try {
        // Verify ownership
        const { data: chat, error: fetchError } = await supabase
            .from('chats')
            .select('profile_id')
            .eq('id', id)
            .single();

        if (fetchError || !chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }

        // Allow if user owns the chat OR is master
        if (!isMaster && chat.profile_id !== userProfileId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const { error: deleteError } = await supabase
            .from('chats')
            .delete()
            .eq('id', id);

        if (deleteError) throw deleteError;

        return res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error deleting chat:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
