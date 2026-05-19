const fs = require("fs");
const path = require("path");

const files = {
  "app/(auth)/register/page.js": `
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError('');
    if (!form.full_name || !form.email || !form.phone || !form.password)
      return setError('All fields are required.');
    if (form.password !== form.confirm)
      return setError('Passwords do not match.');
    if (form.password.length < 6)
      return setError('Password must be at least 6 characters.');

    setLoading(true);
    const { data, error: signUpErr } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    });

    if (signUpErr) { setError(signUpErr.message); setLoading(false); return; }

    const userId = data?.user?.id;
    if (userId) {
      const { error: profileErr } = await supabase.from('profiles').insert({
        id: userId,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        role: 'student',
      });
      if (profileErr) { setError(profileErr.message); setLoading(false); return; }
    }

    router.push('/dashboard');
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: '8px',
    border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box',
    marginBottom: '16px',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '440px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '1.8rem', color: '#111' }}>Create Account</h1>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '32px', fontSize: '0.9rem' }}>Join and start learning today</p>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <input name="full_name" placeholder="Full Name" value={form.full_name} onChange={handle} style={inputStyle} />
        <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={handle} style={inputStyle} />
        <input name="phone" type="tel" placeholder="Phone Number" value={form.phone} onChange={handle} style={inputStyle} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handle} style={inputStyle} />
        <input name="confirm" type="password" placeholder="Confirm Password" value={form.confirm} onChange={handle} style={{ ...inputStyle, marginBottom: '24px' }} />

        <button
          onClick={submit}
          disabled={loading}
          style={{ width: '100%', padding: '14px', background: '#1a56db', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Creating account…' : 'Register'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#555' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: '#1a56db', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
`.trim(),

  "app/(auth)/login/page.js": `
'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError('');
    if (!form.email || !form.password) return setError('Email and password are required.');
    setLoading(true);

    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (signInErr) { setError(signInErr.message); setLoading(false); return; }
    router.push('/dashboard');
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: '8px',
    border: '1px solid #d1d5db', fontSize: '0.95rem', boxSizing: 'border-box',
    marginBottom: '16px',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '420px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '1.8rem', color: '#111' }}>Welcome Back</h1>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '32px', fontSize: '0.9rem' }}>Sign in to continue learning</p>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <input name="email" type="email" placeholder="Email Address" value={form.email} onChange={handle} style={inputStyle} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handle} style={{ ...inputStyle, marginBottom: '8px' }} />

        <div style={{ textAlign: 'right', marginBottom: '24px' }}>
          <Link href="/forgot-password" style={{ color: '#1a56db', fontSize: '0.85rem', textDecoration: 'none' }}>Forgot password?</Link>
        </div>

        <button
          onClick={submit}
          disabled={loading}
          style={{ width: '100%', padding: '14px', background: '#1a56db', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#555' }}>
          Don't have an account?{' '}
          <Link href="/register" style={{ color: '#1a56db', fontWeight: 600, textDecoration: 'none' }}>Register</Link>
        </p>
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

console.log("\n🎉 SUB-STEP 1e2 complete: register + login pages created.");
