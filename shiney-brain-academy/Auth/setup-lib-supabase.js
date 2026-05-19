const fs = require('fs');

fs.mkdirSync('lib', { recursive: true });

fs.writeFileSync('lib/supabase.js', `import { createClient } from '@supabase/supabase-js';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Browser / client-side client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side client (uses cookies for session)
export const createServerClient = () =>
  createServerComponentClient({ cookies });

// Returns the authenticated user or null
export async function getUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

// Returns true if the authenticated user has the 'admin' role
export async function isAdmin() {
  const user = await getUser();
  if (!user) return false;

  const { data, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error || !data) return false;
  return data.role === 'admin';
}
`);

console.log('✅ lib/supabase.js created successfully.');
