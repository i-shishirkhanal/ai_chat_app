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
        // If master, maybe show all? For now, let's just show providers for the current profile
        // OR if profile_id is 'master', maybe show global providers?
        // The schema has profile_id on providers.

        // If userProfileId is 'master', we might want to see all or specific ones.
        // But for simplicity, let's assume we filter by profile_id if it's a UUID.
        // If it's 'master', maybe we show providers linked to a specific admin profile or all?
        // Let's just fetch providers where profile_id matches.

        let query = supabase.from('providers').select('id, name, base_url, models, type, created_at');

        if (userProfileId !== 'master') {
            query = query.eq('profile_id', userProfileId);
        }

        const { data, error } = await query;

        if (error) throw error;

        return res.status(200).json(data);
    } catch (error: any) {
        console.error('Error fetching providers:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
