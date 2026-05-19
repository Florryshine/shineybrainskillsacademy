const fs = require("fs");
const path = require("path");

const files = {
  "app/(student)/dashboard/page.js": `
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const NAV = [
  { href: '/dashboard',          label: 'Dashboard',    icon: '🏠' },
  { href: '/dashboard/courses',  label: 'My Courses',   icon: '📚' },
  { href: '/courses',            label: 'Browse',       icon: '🔍' },
  { href: '/dashboard/profile',  label: 'Profile',      icon: '👤' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile]       = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/login'); return; }

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(prof);

      const { data: enr } = await supabase
        .from('enrollments')
        .select('id, enrolled_at, completed_at, courses(id, title, description, color, thumbnail_url)')
        .eq('student_id', user.id)
        .order('enrolled_at', { ascending: false });
      setEnrollments(enr || []);
      setLoading(false);
    })();
  }, []);

  const signOut = async () => { await supabase.auth.signOut(); router.push('/login'); };

  const sidebarStyle = {
    width: '240px', background: '#1a56db', color: '#fff',
    display: 'flex', flexDirection: 'column', padding: '24px 0',
    minHeight: '100vh', flexShrink: 0,
  };

  const linkStyle = (active) => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 24px', textDecoration: 'none', fontSize: '0.95rem',
    color: active ? '#fbbf24' : 'rgba(255,255,255,0.85)',
    background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
    fontWeight: active ? 700 : 400,
    borderLeft: active ? '3px solid #fbbf24' : '3px solid transparent',
    transition: 'background 0.15s',
  });

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
      <p style={{ color: '#6b7280' }}>Loading your dashboard…</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f3f4f6', fontFamily: 'sans-serif' }}>

      {/* Sidebar */}
      <aside style={sidebarStyle}>
        <div style={{ padding: '0 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.15)', marginBottom: '16px' }}>
          <p style={{ color: '#fbbf24', fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>🏆 Champions</p>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', marginTop: '4px' }}>Academy</p>
        </div>

        <nav style={{ flex: 1 }}>
          {NAV.map(({ href, label, icon }) => (
            <Link key={href} href={href} style={linkStyle(false)}>
              <span>{icon}</span> {label}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <p style={{ color: '#fff', fontSize: '0.85rem', marginBottom: '8px', fontWeight: 600 }}>
            {profile?.full_name || 'Student'}
          </p>
          <button
            onClick={signOut}
            style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', width: '100%' }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>

        {/* Welcome Banner */}
        <div style={{ background: 'linear-gradient(135deg, #1a56db 0%, #1e40af 100%)', borderRadius: '16px', padding: '32px', color: '#fff', marginBottom: '32px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', right: '-20px', top: '-20px', width: '160px', height: '160px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
          <div style={{ position: 'absolute', right: '40px', bottom: '-40px', width: '200px', height: '200px', background: 'rgba(255,255,255,0.04)', borderRadius: '50%' }} />
          <h1 style={{ fontSize: '1.7rem', margin: '0 0 8px', position: 'relative' }}>
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Champion'} 👋
          </h1>
          <p style={{ opacity: 0.85, margin: 0, position: 'relative' }}>
            {enrollments.length === 0
              ? "You haven't enrolled in any courses yet. Start learning today!"
              : \`You're enrolled in \${enrollments.length} course\${enrollments.length !== 1 ? 's' : ''}. Keep pushing!\`}
          </p>
          {enrollments.length === 0 && (
            <Link href="/courses">
              <button style={{ marginTop: '16px', background: '#fbbf24', color: '#1a1a1a', border: 'none', padding: '10px 24px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', position: 'relative' }}>
                Browse Courses
              </button>
            </Link>
          )}
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Enrolled',  value: enrollments.length, icon: '📚' },
            { label: 'Completed', value: enrollments.filter(e => e.completed_at).length, icon: '✅' },
            { label: 'In Progress', value: enrollments.filter(e => !e.completed_at).length, icon: '⚡' },
          ].map(({ label, value, icon }) => (
            <div key={label} style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.6rem', marginBottom: '6px' }}>{icon}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1a56db' }}>{value}</div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '2px' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* My Courses */}
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '20px', color: '#111' }}>My Courses</h2>

        {enrollments.length === 0 ? (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🎓</div>
            <p style={{ margin: 0 }}>No enrollments yet. <Link href="/courses" style={{ color: '#1a56db', fontWeight: 600 }}>Find a course</Link> to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {enrollments.map(({ id, enrolled_at, completed_at, courses: c }) => (
              <div key={id} style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
                <div style={{ height: '8px', background: c?.color || '#1a56db' }} />
                <div style={{ padding: '20px' }}>
                  {c?.thumbnail_url && (
                    <img src={c.thumbnail_url} alt={c.title} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', marginBottom: '14px' }} />
                  )}
                  <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#111' }}>{c?.title}</h3>
                  <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: '#6b7280', lineHeight: '1.4' }}>
                    {c?.description?.slice(0, 80)}{c?.description?.length > 80 ? '…' : ''}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '0.75rem', padding: '4px 10px', borderRadius: '999px', fontWeight: 600,
                      background: completed_at ? '#d1fae5' : '#eff6ff',
                      color: completed_at ? '#065f46' : '#1a56db',
                    }}>
                      {completed_at ? '✅ Completed' : '⚡ In Progress'}
                    </span>
                    <Link href={\`/courses/\${c?.id}\`}>
                      <button style={{ background: '#1a56db', color: '#fff', border: 'none', padding: '7px 16px', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}>
                        Continue
                      </button>
                    </Link>
                  </div>
                  <p style={{ margin: '12px 0 0', fontSize: '0.75rem', color: '#9ca3af' }}>
                    Enrolled {new Date(enrolled_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
`.trim(),
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
  console.log(\`✅ Created: \${filePath}\`);
}

console.log("\n🎉 SUB-STEP 2a complete: student dashboard created.");
