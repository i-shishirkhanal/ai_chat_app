import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables.');
}

// Use Service Role Key for backend operations to bypass RLS when needed
// or to manage admin tasks.
export const supabase = createClient(supabaseUrl, supabaseServiceKey);
