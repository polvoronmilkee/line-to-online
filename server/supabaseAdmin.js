import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Paths resolve from the directory the server is started in (the repo root).
dotenv.config({ path: ['.env.local', '.env'], quiet: true });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing Supabase Environment Variables in Backend');
}

export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});
