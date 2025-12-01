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

    try {
        const { data, error } = await supabase
            .from('chats')
            .select('*')
            .eq('profile_id', userProfileId)
            .order('updated_at', { ascending: false });

        if (error) throw error;

        return res.status(200).json(data);
    } catch (error: any) {
        console.error('Error fetching chats:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
