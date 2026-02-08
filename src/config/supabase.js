const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

let supabase = null;

// Check if credentials are real (not placeholder URLs)
const isRealCredentials = supabaseUrl && supabaseKey && 
  supabaseUrl !== 'https://your-project.supabase.co' && 
  !supabaseKey.includes('example');

if (isRealCredentials) {
  supabase = createClient(supabaseUrl, supabaseKey);
  console.log('[Supabase] Client initialized with real credentials');
} else {
  console.log('[Demo Mode] Using mock data - Supabase credentials are placeholders');
  // Create a mock client that always fails, so contentService can fall back to mock data
  supabase = {
    from: () => ({
      select: () => ({
        ilike: () => ({
          limit: async () => ({ 
            data: null,
            error: new Error('Demo mode: using mock data') 
          })
        })
      }),
      insert: () => ({
        select: async () => ({ 
          data: null,
          error: new Error('Demo mode: analytics disabled') 
        })
      })
    })
  };
}

module.exports = supabase;
