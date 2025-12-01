import { createClient } from '@supabase/supabase-js';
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

async function listProfiles() {
    const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, name, created_at');

    if (error) {
        console.error('Error fetching profiles:', error);
    } else {
        console.log('Existing Profiles:');
        profiles?.forEach(p => {
            console.log(`- ${p.name} (ID: ${p.id})`);
        });
    }
}

listProfiles();
