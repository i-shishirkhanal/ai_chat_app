import { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../lib/supabase';
import { verifyPin } from '../lib/verifyPin';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { profile_id, pin } = req.body;

    if (!pin) {
        return res.status(400).json({ error: 'PIN is required' });
    }

    try {
        let isValid = false;
        let userProfile = null;
        let isMaster = false;

        // 1. Check if it's the Master PIN
        const { data: masterPinData } = await supabase
            .from('master_pin')
            .select('pin_hash')
            .single();

        if (masterPinData) {
            const isMasterPin = await verifyPin(pin, masterPinData.pin_hash);
            if (isMasterPin) {
                isValid = true;
                isMaster = true;
            }
        }

        // 2. If not Master PIN, check Profile PIN (if profile_id provided)
        if (!isValid && profile_id) {
            const { data: profileData } = await supabase
                .from('profiles')
                .select('id, name, pin_hash')
                .eq('id', profile_id)
                .single();

            if (profileData) {
                const isProfilePin = await verifyPin(pin, profileData.pin_hash);
                if (isProfilePin) {
                    isValid = true;
                    userProfile = profileData;
                    // Grant Master/Admin rights to 'shishir'
                    if (userProfile.name.toLowerCase() === 'shishir') {
                        isMaster = true;
                    }
                }
            }
        }

        if (!isValid) {
            return res.status(401).json({ error: 'Invalid PIN' });
        }

        // 3. Generate JWT
        const tokenPayload = {
            profile_id: profile_id || 'master', // 'master' if logging in without specific profile (admin mode)
            is_master: isMaster,
            name: userProfile?.name || 'Master User',
        };

        const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '7d' });

        return res.status(200).json({
            token,
            profile: userProfile ? { id: userProfile.id, name: userProfile.name } : null,
            is_master: isMaster,
        });

    } catch (error: any) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}
