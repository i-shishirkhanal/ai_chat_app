import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../../lib/supabase';
import { hashPin } from '../../lib/hashPin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { name, pin, avatar_url } = req.body;

    if (!name || !pin) {
        return res.status(400).json({ error: 'Name and PIN are required' });
    }

    if (pin.length < 4) {
        return res.status(400).json({ error: 'PIN must be at least 4 digits' });
    }

    try {
        const pinHash = await hashPin(pin);

        const { data, error } = await supabase
            .from('profiles')
            .insert([
                {
                    name,
                    pin_hash: pinHash,
                    avatar_url,
                },
            ])
            .select('id, name, avatar_url, created_at')
            .single();

        if (error) {
            throw error;
        }

        return res.status(201).json(data);
    } catch (error: any) {
        console.error('Error creating profile:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
