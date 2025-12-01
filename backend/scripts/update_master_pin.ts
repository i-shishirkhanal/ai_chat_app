import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function updateMasterPin() {
    const newPin = '4398';
    const salt = await bcrypt.genSalt(10);
    const pinHash = await bcrypt.hash(newPin, salt);

    console.log('Updating Master PIN...');

    // Check if row exists
    const { data: existing } = await supabase.from('master_pin').select('id').single();

    if (existing) {
        const { error } = await supabase
            .from('master_pin')
            .update({ pin_hash: pinHash, updated_at: new Date().toISOString() })
            .eq('id', 1);

        if (error) {
            console.error('Error updating Master PIN:', error);
        } else {
            console.log('Master PIN updated successfully to 4398');
        }
    } else {
        const { error } = await supabase
            .from('master_pin')
            .insert([{ id: 1, pin_hash: pinHash }]);

        if (error) {
            console.error('Error inserting Master PIN:', error);
        } else {
            console.log('Master PIN created successfully (4398)');
        }
    }
}

updateMasterPin();
