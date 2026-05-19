const fs = require("fs");
const path = require("path");

const files = {
  "app/admin/login/page.js": `
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError('');
    if (!form.email || !form.password) return setError('Email and password are required.');
    setLoading(true);

    const { data, error: signInErr } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (signInErr) { setError(signInErr.message); setLoading(false); return; }

    const userId = data?.user?.id;
    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (profileErr || profile?.role !== 'admin') {
      await supabase.auth.signOut();
      setError('Access denied. Admins only.');
      setLoading(false);
      return;
    }

    router.push('/admin/dashboard');
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: '8px',
    border: '1px solid #374151', background: '#1f2937', color: '#f9fafb',
    fontSize: '0.95rem', boxSizing: 'border-box', marginBottom: '16px',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#1f2937', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.4)', border: '1px solid #374151' }}>

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ width: '48px', height: '48px', background: '#1a56db', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.4rem' }}>
            🛡️
          </div>
          <h1 style={{ color: '#f9fafb', fontSize: '1.6rem', marginBottom: '6px' }}>Admin Portal</h1>
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Restricted access — admins only</p>
        </div>

        {error && (
          <div style={{ background: '#450a0a', border: '1px solid #b91c1c', color: '#fca5a5', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <input name="email" type="email" placeholder="Admin Email" value={form.email} onChange={handle} style={inputStyle} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handle} style={{ ...inputStyle, marginBottom: '24px' }} />

        <button
          onClick={submit}
          disabled={loading}
          style={{ width: '100%', padding: '14px', background: '#1a56db', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Verifying…' : 'Sign In'}
        </button>

      </div>
    </div>
  );
}
`.trim(),
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`✅ Created: ${filePath}`);
}

console.log("\n🎉 SUB-STEP 1e3 complete: admin login page created.");
