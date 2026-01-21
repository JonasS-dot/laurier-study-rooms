import { createClient } from '@supabase/supabase-js'

// Get Supabase credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create Supabase client if credentials are available
// Components will handle the case where Supabase isn't configured
let supabase = null

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
} else {
  console.warn(
    '⚠️ Supabase credentials not found. Please create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
  )
  // Export a mock object that throws helpful errors
  // Create a minimal client that will fail gracefully
  supabase = createClient('https://placeholder.supabase.co', 'placeholder-key')
  
  // Override methods to provide helpful errors
  const originalFrom = supabase.from
  supabase.from = () => ({
    select: () => ({
      eq: () => ({
        order: () => Promise.resolve({ data: null, error: { message: 'Missing Supabase environment variables' } }),
        single: () => Promise.resolve({ data: null, error: { message: 'Missing Supabase environment variables' } }),
      }),
      insert: () => Promise.resolve({ data: null, error: { message: 'Missing Supabase environment variables' } }),
    }),
  })
}

export { supabase }
