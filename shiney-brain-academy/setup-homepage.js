const fs = require("fs");
const path = require("path");

const files = {
  "app/page.js": `
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function HomePage() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    supabase
      .from('courses')
      .select('id, title, description, price, image_url')
      .limit(3)
      .then(({ data }) => { if (data) setCourses(data); });
  }, []);

  return (
    <main>
      {/* Hero */}
      <section style={{ background: '#1a56db', color: '#fff', padding: '80px 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.8rem', color: '#fbbf24', marginBottom: '16px' }}>
          Where Champions Are Made
        </h1>
        <p style={{ fontSize: '1.1rem', marginBottom: '32px', opacity: 0.9 }}>
          Learn from the best. Train like a champion.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/courses">
            <button style={{ background: '#fbbf24', color: '#1a1a1a', padding: '14px 32px', borderRadius: '8px', border: 'none', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}>
              Browse Courses
            </button>
          </Link>
          <Link href="/register">
            <button style={{ background: 'transparent', color: '#fff', padding: '14px 32px', borderRadius: '8px', border: '2px solid #fff', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}>
              Get Started Free
            </button>
          </Link>
        </div>
      </section>

      {/* Featured Courses */}
      <section style={{ padding: '64px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '2rem' }}>Featured Courses</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {courses.length === 0 ? (
            <p style={{ textAlign: 'center', gridColumn: '1/-1', color: '#888' }}>Loading courses…</p>
          ) : courses.map((c) => (
            <div key={c.id} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              {c.image_url && <img src={c.image_url} alt={c.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />}
              <div style={{ padding: '20px' }}>
                <h3 style={{ marginBottom: '8px' }}>{c.title}</h3>
                <p style={{ color: '#555', fontSize: '0.9rem', marginBottom: '16px' }}>{c.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: '#1a56db' }}>${c.price}</span>
                  <Link href={\`/courses/\${c.id}\`}>
                    <button style={{ background: '#1a56db', color: '#fff', padding: '8px 20px', borderRadius: '6px', border: 'none', cursor: 'pointer' }}>View</button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section style={{ background: '#f9fafb', padding: '64px 24px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '48px', fontSize: '2rem' }}>How It Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '32px', maxWidth: '900px', margin: '0 auto' }}>
          {[
            { step: '1', title: 'Create an Account', desc: 'Sign up in seconds — no credit card required.' },
            { step: '2', title: 'Choose a Course', desc: 'Browse expert-led courses and pick your path.' },
            { step: '3', title: 'Start Learning', desc: 'Watch, practice, and earn your certificate.' },
          ].map(({ step, title, desc }) => (
            <div key={step} style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '56px', height: '56px', background: '#1a56db', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.4rem', fontWeight: 700 }}>
                {step}
              </div>
              <h3 style={{ marginBottom: '8px' }}>{title}</h3>
              <p style={{ color: '#666', fontSize: '0.9rem' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '64px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '48px', fontSize: '2rem' }}>What Our Students Say</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
          {[
            { name: 'Amara D.', quote: 'This platform completely changed how I approach training. World-class content!', role: 'Pro Athlete' },
            { name: 'Chukwudi O.', quote: 'The coaches here are phenomenal. I hit my personal best within 6 weeks.', role: 'Marathon Runner' },
            { name: 'Fatima B.', quote: 'Easy to follow, incredibly motivating. I recommend it to everyone I know.', role: 'Fitness Coach' },
          ].map(({ name, quote, role }) => (
            <div key={name} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <p style={{ color: '#444', fontStyle: 'italic', marginBottom: '20px' }}>"{quote}"</p>
              <div>
                <strong>{name}</strong>
                <p style={{ color: '#888', fontSize: '0.85rem' }}>{role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
`.trim(),

  "components/Footer.js": `
export default function Footer() {
  return (
    <footer style={{ background: '#111827', color: '#9ca3af', padding: '40px 24px', textAlign: 'center' }}>
      <p style={{ marginBottom: '8px', color: '#fff', fontWeight: 600, fontSize: '1.1rem' }}>ChampionsAcademy</p>
      <p style={{ fontSize: '0.85rem' }}>© {new Date().getFullYear()} All rights reserved.</p>
      <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '24px', fontSize: '0.85rem' }}>
        <a href="/about" style={{ color: '#9ca3af', textDecoration: 'none' }}>About</a>
        <a href="/courses" style={{ color: '#9ca3af', textDecoration: 'none' }}>Courses</a>
        <a href="/contact" style={{ color: '#9ca3af', textDecoration: 'none' }}>Contact</a>
        <a href="/privacy" style={{ color: '#9ca3af', textDecoration: 'none' }}>Privacy</a>
      </div>
    </footer>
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

console.log("\n🎉 SUB-STEP 1e1 complete: homepage + footer created.");
