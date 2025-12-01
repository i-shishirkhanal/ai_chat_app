import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../../lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, name, avatar_url, created_at')
            .order('created_at', { ascending: true });

        if (error) {
            throw error;
        }

        return res.status(200).json(data);
    } catch (error: any) {
        console.error('Error fetching profiles:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
