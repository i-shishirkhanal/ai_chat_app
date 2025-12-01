import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../../lib/supabase';
import { encryptKey } from '../../lib/encryptKey';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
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

    const { id, name, base_url, api_key, models, type } = req.body;

    if (!id || !name || !base_url) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        // Verify ownership
        const { data: existing, error: fetchError } = await supabase
            .from('providers')
            .select('profile_id')
            .eq('id', id)
            .single();

        if (fetchError || !existing) {
            return res.status(404).json({ error: 'Provider not found' });
        }

        if (existing.profile_id !== userProfileId && userProfileId !== 'master') {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const updates: any = {
            name,
            base_url,
            models: models || [],
            type: type || 'chat',
        };

        if (api_key) {
            updates.api_key_encrypted = encryptKey(api_key);
        }

        const { data, error } = await supabase
            .from('providers')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return res.status(200).json(data);
    } catch (error: any) {
        console.error('Error updating provider:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
