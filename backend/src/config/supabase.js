const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Use Service Role Key to bypass RLS and act as admin
const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
