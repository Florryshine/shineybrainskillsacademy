const fs = require('fs');

fs.mkdirSync('components', { recursive: true });

fs.writeFileSync('components/Navbar.js', `'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{ background: '#1a73e8' }} className="w-full shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span
            style={{ background: '#FFCC00', color: '#1a1a1a' }}
            className="font-black text-lg px-2 py-0.5 rounded tracking-tight group-hover:scale-105 transition-transform"
          >
            ✦ SBA
          </span>
          <span className="text-white font-bold text-base hidden sm:block tracking-wide">
            Shiney Brain Academy
          </span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden md:flex items-center gap-6 text-white font-medium text-sm">
          <li><Link href="/courses" className="hover:text-yellow-300 transition-colors">Courses</Link></li>
          <li><Link href="/dashboard" className="hover:text-yellow-300 transition-colors">Dashboard</Link></li>
          <li><Link href="/about" className="hover:text-yellow-300 transition-colors">About</Link></li>
          <li>
            <Link
              href="/login"
              style={{ background: '#FFCC00', color: '#1a1a1a' }}
              className="px-4 py-1.5 rounded-full font-bold hover:brightness-110 transition"
            >
              Sign In
            </Link>
          </li>
        </ul>

        {/* Hamburger */}
        <button
          className="md:hidden text-white focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{ background: '#1558b0' }} className="md:hidden px-4 pb-4 flex flex-col gap-3 text-white font-medium text-sm">
          <Link href="/courses" onClick={() => setMenuOpen(false)} className="hover:text-yellow-300 transition-colors py-1">Courses</Link>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="hover:text-yellow-300 transition-colors py-1">Dashboard</Link>
          <Link href="/about" onClick={() => setMenuOpen(false)} className="hover:text-yellow-300 transition-colors py-1">About</Link>
          <Link
            href="/login"
            onClick={() => setMenuOpen(false)}
            style={{ background: '#FFCC00', color: '#1a1a1a' }}
            className="px-4 py-2 rounded-full font-bold text-center hover:brightness-110 transition w-full"
          >
            Sign In
          </Link>
        </div>
      )}
    </nav>
  );
}
`);

fs.writeFileSync('components/Footer.js', `import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ background: '#1a1a1a', color: '#ffffff' }} className="w-full mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        {/* Brand */}
        <div className="flex flex-col gap-2">
          <span
            style={{ background: '#FFCC00', color: '#1a1a1a' }}
            className="font-black text-lg px-2 py-0.5 rounded w-fit tracking-tight"
          >
            ✦ SBA
          </span>
          <p className="text-sm text-gray-400 leading-relaxed">
            Empowering curious minds with world-class online education.
          </p>
        </div>

        {/* Links */}
        <div className="flex flex-col gap-2">
          <h4 style={{ color: '#FFCC00' }} className="font-bold text-sm uppercase tracking-widest mb-1">Explore</h4>
          <Link href="/courses" className="text-sm text-gray-400 hover:text-white transition-colors">Courses</Link>
          <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">Dashboard</Link>
          <Link href="/about" className="text-sm text-gray-400 hover:text-white transition-colors">About Us</Link>
        </div>

        {/* Legal */}
        <div className="flex flex-col gap-2">
          <h4 style={{ color: '#FFCC00' }} className="font-bold text-sm uppercase tracking-widest mb-1">Legal</h4>
          <Link href="/privacy" className="text-sm text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="text-sm text-gray-400 hover:text-white transition-colors">Terms of Service</Link>
          <Link href="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">Contact</Link>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #2e2e2e' }} className="text-center text-xs text-gray-600 py-4">
        © {new Date().getFullYear()} Shiney Brain Academy. All rights reserved.
      </div>
    </footer>
  );
}
`);

fs.writeFileSync('components/CourseCard.js', `import Link from 'next/link';
import Image from 'next/image';

export default function CourseCard({ course }) {
  const {
    id,
    title,
    description,
    thumbnail,
    price,
    category,
    instructor,
    lessonCount,
  } = course;

  return (
    <Link href={\`/courses/\${id}\`} className="group block rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 bg-white border border-gray-100">
      {/* Thumbnail */}
      <div className="relative w-full h-44 bg-gray-100 overflow-hidden">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div style={{ background: '#1a73e8' }} className="w-full h-full flex items-center justify-center">
            <span className="text-5xl">🧠</span>
          </div>
        )}
        {category && (
          <span
            style={{ background: '#FFCC00', color: '#1a1a1a' }}
            className="absolute top-3 left-3 text-xs font-bold px-2 py-0.5 rounded-full shadow"
          >
            {category}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-2">
        <h3 style={{ color: '#1a1a1a' }} className="font-bold text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
          {title}
        </h3>
        {description && (
          <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{description}</p>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="text-xs text-gray-400">
            {instructor && <span>By <span className="font-medium text-gray-600">{instructor}</span></span>}
            {lessonCount != null && <span className="ml-2">· {lessonCount} lessons</span>}
          </div>
          <span style={{ color: '#1a73e8' }} className="font-black text-base">
            {price === 0 ? 'Free' : \`₦\${Number(price).toLocaleString()}\`}
          </span>
        </div>
      </div>

      {/* CTA Bar */}
      <div
        style={{ background: '#1a73e8' }}
        className="px-4 py-2 text-white text-xs font-semibold text-center group-hover:bg-blue-700 transition-colors"
      >
        View Course →
      </div>
    </Link>
  );
}
`);

fs.writeFileSync('components/EnrollmentStatusBadge.js', `const STATUS_STYLES = {
  enrolled: {
    bg: '#1a73e8',
    color: '#ffffff',
    label: '✓ Enrolled',
  },
  completed: {
    bg: '#16a34a',
    color: '#ffffff',
    label: '🏆 Completed',
  },
  pending: {
    bg: '#FFCC00',
    color: '#1a1a1a',
    label: '⏳ Pending',
  },
  expired: {
    bg: '#e53e3e',
    color: '#ffffff',
    label: '✕ Expired',
  },
  not_enrolled: {
    bg: '#e5e7eb',
    color: '#6b7280',
    label: 'Not Enrolled',
  },
};

export default function EnrollmentStatusBadge({ status = 'not_enrolled', className = '' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.not_enrolled;

  return (
    <span
      style={{ background: style.bg, color: style.color }}
      className={\`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm \${className}\`}
    >
      {style.label}
    </span>
  );
}
`);

console.log('✅ All components created successfully.');
