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
    try {
        const decoded: any = jwt.verify(token, JWT_SECRET);
        userProfileId = decoded.profile_id;
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }

    const { id } = req.body;

    if (!id) {
        return res.status(400).json({ error: 'Provider ID is required' });
    }

    try {
        // Verify ownership
        const { data: provider, error: fetchError } = await supabase
            .from('providers')
            .select('profile_id')
            .eq('id', id)
            .single();

        if (fetchError || !provider) {
            return res.status(404).json({ error: 'Provider not found' });
        }

        if (userProfileId !== 'master' && provider.profile_id !== userProfileId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const { error: deleteError } = await supabase
            .from('providers')
            .delete()
            .eq('id', id);

        if (deleteError) throw deleteError;

        return res.status(200).json({ success: true });
    } catch (error: any) {
        console.error('Error deleting provider:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
