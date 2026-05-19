#!/usr/bin/env node
/**
 * setup-dashboard-extras.js
 * ─────────────────────────────────────────────────────────────
 * Writes the full  app/(student)/dashboard/page.js  with:
 *   • Browse Courses   – published courses not yet enrolled
 *   • Notifications    – green (approved) / red (rejected) alerts
 *   • Progress Bars    – yellow-filled bars for active enrolments
 * ─────────────────────────────────────────────────────────────
 * Usage:  node setup-dashboard-extras.js
 */

const fs   = require("fs");
const path = require("path");

/* ── destination ─────────────────────────────────────────────── */
const TARGET_DIR  = path.join(process.cwd(), "app", "(student)", "dashboard");
const TARGET_FILE = path.join(TARGET_DIR, "page.js");

/* ── page source ─────────────────────────────────────────────── */
const PAGE_SOURCE = /* js */ `"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/* ═══════════════════════════════════════════════════════════════
   TYPES  (JSDoc – no TypeScript required)
   ═══════════════════════════════════════════════════════════════ */
/**
 * @typedef {{ id:string, title:string, instructor:string,
 *             thumbnail:string, category:string }} Course
 * @typedef {{ id:string, courseId:string, courseTitle:string,
 *             progress:number, status:"active"|"completed" }} Enrollment
 * @typedef {{ id:string, type:"approved"|"rejected",
 *             message:string, createdAt:string, read:boolean }} Notification
 */

/* ═══════════════════════════════════════════════════════════════
   MOCK DATA  (replace with real API calls / server actions)
   ═══════════════════════════════════════════════════════════════ */
/** @type {Course[]} */
const MOCK_BROWSE = [
  { id:"c1", title:"Advanced React Patterns",  instructor:"Ada Okafor",
    thumbnail:"https://placehold.co/320x180/1e293b/94a3b8?text=React",
    category:"Frontend" },
  { id:"c2", title:"Node.js Microservices",    instructor:"Emeka Nwosu",
    thumbnail:"https://placehold.co/320x180/1e293b/94a3b8?text=Node",
    category:"Backend" },
  { id:"c3", title:"UI/UX Fundamentals",       instructor:"Chisom Eze",
    thumbnail:"https://placehold.co/320x180/1e293b/94a3b8?text=UX",
    category:"Design" },
  { id:"c4", title:"Data Structures & Algos",  instructor:"Tunde Bello",
    thumbnail:"https://placehold.co/320x180/1e293b/94a3b8?text=DSA",
    category:"CS" },
];

/** @type {Enrollment[]} */
const MOCK_ENROLLMENTS = [
  { id:"e1", courseId:"cx1", courseTitle:"JavaScript Essentials",
    progress:72, status:"active" },
  { id:"e2", courseId:"cx2", courseTitle:"Python for Data Science",
    progress:45, status:"active" },
  { id:"e3", courseId:"cx3", courseTitle:"HTML & CSS Bootcamp",
    progress:100, status:"completed" },
];

/** @type {Notification[]} */
const MOCK_NOTIFICATIONS = [
  { id:"n1", type:"approved",
    message:"Your payment for \\"JavaScript Essentials\\" has been approved.",
    createdAt:"2025-05-17T10:24:00Z", read:false },
  { id:"n2", type:"rejected",
    message:"Your payment for \\"Machine Learning 101\\" was rejected. Please retry.",
    createdAt:"2025-05-16T08:10:00Z", read:false },
  { id:"n3", type:"approved",
    message:"Your payment for \\"Python for Data Science\\" has been approved.",
    createdAt:"2025-05-15T14:55:00Z", read:true },
];

/* ═══════════════════════════════════════════════════════════════
   SMALL COMPONENTS
   ═══════════════════════════════════════════════════════════════ */

/** Yellow progress bar ----------------------------------------- */
function ProgressBar({ value = 0 }) {
  return (
    <div className="progress-track" role="progressbar"
         aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: \`\${Math.min(value, 100)}%\` }} />
      <span className="progress-label">{value}%</span>
    </div>
  );
}

/** Single notification alert ------------------------------------ */
function NotificationAlert({ note, onDismiss }) {
  const isApproved = note.type === "approved";
  return (
    <div className={\`notif-alert \${isApproved ? "notif-approved" : "notif-rejected"}\`}
         role="alert">
      <span className="notif-icon">{isApproved ? "✓" : "✕"}</span>
      <p className="notif-text">{note.message}</p>
      <button className="notif-dismiss" onClick={() => onDismiss(note.id)}
              aria-label="Dismiss notification">×</button>
    </div>
  );
}

/** Course card -------------------------------------------------- */
function CourseCard({ course, onEnroll }) {
  return (
    <article className="course-card">
      <div className="course-thumb-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={course.thumbnail} alt={course.title} className="course-thumb" />
        <span className="course-badge">{course.category}</span>
      </div>
      <div className="course-body">
        <h3 className="course-title">{course.title}</h3>
        <p className="course-instructor">by {course.instructor}</p>
        <button className="btn-enroll" onClick={() => onEnroll(course)}>
          Enroll Now
        </button>
      </div>
    </article>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════ */
export default function StudentDashboardPage() {

  /* ── state ── */
  const [browseCourses,  setBrowseCourses]  = useState(/** @type {Course[]} */       ([]));
  const [enrollments,    setEnrollments]    = useState(/** @type {Enrollment[]} */   ([]));
  const [notifications,  setNotifications]  = useState(/** @type {Notification[]} */ ([]));
  const [enrolledIds,    setEnrolledIds]    = useState(/** @type {Set<string>} */    (new Set()));
  const [toastMsg,       setToastMsg]       = useState("");

  /* ── seed data (swap for real fetch/server-action) ── */
  useEffect(() => {
    setBrowseCourses(MOCK_BROWSE);
    setEnrollments(MOCK_ENROLLMENTS);
    setNotifications(MOCK_NOTIFICATIONS);
  }, []);

  /* ── handlers ── */
  function handleEnroll(course) {
    // TODO: call your real enrolment API here
    setEnrolledIds(prev => new Set([...prev, course.id]));
    showToast(\`Enrolled in "\${course.title}"!\`);
    setBrowseCourses(prev => prev.filter(c => c.id !== course.id));
  }

  function dismissNotification(id) {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  }

  /* unread count badge */
  const unreadCount = notifications.filter(n => !n.read).length;

  /* ── render ── */
  return (
    <>
      {/* ── global styles (scoped via class prefix) ─────────── */}
      <style>{\`
        /* ---------- design tokens ---------- */
        :root {
          --ds-bg:           #0f172a;
          --ds-surface:      #1e293b;
          --ds-surface-2:    #263348;
          --ds-border:       #334155;
          --ds-text:         #e2e8f0;
          --ds-text-muted:   #94a3b8;
          --ds-accent:       #f59e0b;   /* amber / yellow */
          --ds-accent-dark:  #d97706;
          --ds-green:        #16a34a;
          --ds-green-bg:     #14532d33;
          --ds-green-border: #16a34a88;
          --ds-red:          #dc2626;
          --ds-red-bg:       #7f1d1d33;
          --ds-red-border:   #dc262688;
          --ds-radius:       12px;
          --ds-radius-sm:    8px;
          font-family: 'Sora', 'DM Sans', system-ui, sans-serif;
        }

        /* ---------- layout ---------- */
        .ds-page {
          min-height: 100vh;
          background: var(--ds-bg);
          color: var(--ds-text);
          padding: 2rem clamp(1rem, 5vw, 3rem);
        }
        .ds-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2.5rem;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .ds-header h1 {
          font-size: clamp(1.4rem, 3vw, 2rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--ds-text);
        }
        .ds-header h1 span { color: var(--ds-accent); }
        .ds-section {
          margin-bottom: 3rem;
        }
        .ds-section-title {
          font-size: 1.1rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--ds-text-muted);
          margin-bottom: 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }
        .ds-section-title::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--ds-border);
        }

        /* ---------- notification bell ---------- */
        .ds-bell-btn {
          position: relative;
          background: var(--ds-surface);
          border: 1px solid var(--ds-border);
          color: var(--ds-text);
          border-radius: 50%;
          width: 44px; height: 44px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem;
          cursor: pointer;
          transition: background 0.2s;
        }
        .ds-bell-btn:hover { background: var(--ds-surface-2); }
        .ds-bell-badge {
          position: absolute;
          top: 5px; right: 5px;
          background: var(--ds-red);
          color: #fff;
          font-size: 0.6rem;
          font-weight: 700;
          border-radius: 50%;
          width: 16px; height: 16px;
          display: flex; align-items: center; justify-content: center;
        }

        /* ---------- notifications ---------- */
        .notif-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .notif-alert {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-radius: var(--ds-radius-sm);
          border-left: 4px solid;
          animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .notif-approved {
          background: var(--ds-green-bg);
          border-color: var(--ds-green);
        }
        .notif-rejected {
          background: var(--ds-red-bg);
          border-color: var(--ds-red);
        }
        .notif-icon {
          font-size: 1rem;
          font-weight: 800;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .notif-approved .notif-icon { color: var(--ds-green); }
        .notif-rejected .notif-icon { color: var(--ds-red); }
        .notif-text {
          flex: 1;
          font-size: 0.9rem;
          color: var(--ds-text);
          margin: 0;
          line-height: 1.5;
        }
        .notif-dismiss {
          background: transparent;
          border: none;
          color: var(--ds-text-muted);
          cursor: pointer;
          font-size: 1.2rem;
          line-height: 1;
          padding: 0;
          flex-shrink: 0;
          transition: color 0.2s;
        }
        .notif-dismiss:hover { color: var(--ds-text); }

        /* ---------- progress bars ---------- */
        .enroll-list { display: flex; flex-direction: column; gap: 1.25rem; }
        .enroll-item {
          background: var(--ds-surface);
          border: 1px solid var(--ds-border);
          border-radius: var(--ds-radius);
          padding: 1.1rem 1.4rem;
        }
        .enroll-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .enroll-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--ds-text);
        }
        .enroll-status {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .status-active    { background:#f59e0b22; color:var(--ds-accent); }
        .status-completed { background:#16a34a22; color:#4ade80; }

        /* yellow progress bar */
        .progress-track {
          position: relative;
          height: 10px;
          background: var(--ds-surface-2);
          border-radius: 999px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--ds-accent) 0%, var(--ds-accent-dark) 100%);
          border-radius: 999px;
          transition: width 0.6s cubic-bezier(.4,0,.2,1);
        }
        .progress-label {
          position: absolute;
          right: 0; top: 50%;
          transform: translateY(-50%) translateX(calc(100% + 8px));
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--ds-accent);
        }

        /* ---------- browse courses ---------- */
        .courses-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 1.5rem;
        }
        .course-card {
          background: var(--ds-surface);
          border: 1px solid var(--ds-border);
          border-radius: var(--ds-radius);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .course-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0,0,0,.4);
        }
        .course-thumb-wrap { position: relative; }
        .course-thumb {
          width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block;
        }
        .course-badge {
          position: absolute;
          top: 10px; left: 10px;
          background: var(--ds-accent);
          color: #000;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .course-body {
          padding: 1rem 1.25rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          flex: 1;
        }
        .course-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--ds-text);
          margin: 0;
          line-height: 1.4;
        }
        .course-instructor {
          font-size: 0.8rem;
          color: var(--ds-text-muted);
          margin: 0 0 0.5rem;
        }
        .btn-enroll {
          margin-top: auto;
          background: var(--ds-accent);
          color: #000;
          border: none;
          border-radius: var(--ds-radius-sm);
          padding: 0.55rem 1rem;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s;
          letter-spacing: 0.02em;
        }
        .btn-enroll:hover {
          background: var(--ds-accent-dark);
          transform: scale(1.03);
        }
        .btn-enroll:active { transform: scale(0.98); }

        /* ---------- empty state ---------- */
        .ds-empty {
          text-align: center;
          padding: 2.5rem 1rem;
          color: var(--ds-text-muted);
          font-size: 0.9rem;
          background: var(--ds-surface);
          border: 1px dashed var(--ds-border);
          border-radius: var(--ds-radius);
        }

        /* ---------- toast ---------- */
        .ds-toast {
          position: fixed;
          bottom: 2rem; left: 50%;
          transform: translateX(-50%);
          background: var(--ds-accent);
          color: #000;
          font-size: 0.88rem;
          font-weight: 600;
          padding: 0.75rem 1.5rem;
          border-radius: 999px;
          box-shadow: 0 4px 16px rgba(0,0,0,.4);
          z-index: 9999;
          animation: fadeUp 0.3s ease;
        }
        @keyframes fadeUp {
          from { opacity:0; transform: translate(-50%, 12px); }
          to   { opacity:1; transform: translate(-50%, 0); }
        }
      \`}</style>

      <main className="ds-page">

        {/* ── header ─────────────────────────────────────────── */}
        <header className="ds-header">
          <h1>Student <span>Dashboard</span></h1>
          <button className="ds-bell-btn" aria-label="Notifications">
            🔔
            {unreadCount > 0 && (
              <span className="ds-bell-badge">{unreadCount}</span>
            )}
          </button>
        </header>

        {/* ══ SECTION 1 – NOTIFICATIONS ══════════════════════════ */}
        <section className="ds-section" aria-labelledby="notif-heading">
          <h2 className="ds-section-title" id="notif-heading">
            🔔 Notifications
          </h2>
          {notifications.length === 0 ? (
            <div className="ds-empty">You're all caught up — no notifications.</div>
          ) : (
            <div className="notif-list">
              {notifications.map(n => (
                <NotificationAlert
                  key={n.id}
                  note={n}
                  onDismiss={dismissNotification}
                />
              ))}
            </div>
          )}
        </section>

        {/* ══ SECTION 2 – ACTIVE ENROLLMENTS + PROGRESS ═════════ */}
        <section className="ds-section" aria-labelledby="progress-heading">
          <h2 className="ds-section-title" id="progress-heading">
            📈 My Courses
          </h2>
          {enrollments.length === 0 ? (
            <div className="ds-empty">No enrolments yet. Browse courses below!</div>
          ) : (
            <div className="enroll-list">
              {enrollments.map(e => (
                <div key={e.id} className="enroll-item">
                  <div className="enroll-header">
                    <span className="enroll-title">{e.courseTitle}</span>
                    <span className={\`enroll-status status-\${e.status}\`}>
                      {e.status}
                    </span>
                  </div>
                  <ProgressBar value={e.progress} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ══ SECTION 3 – BROWSE COURSES ═════════════════════════ */}
        <section className="ds-section" aria-labelledby="browse-heading">
          <h2 className="ds-section-title" id="browse-heading">
            🎓 Browse Courses
          </h2>
          {browseCourses.length === 0 ? (
            <div className="ds-empty">
              You're enrolled in all available courses. Check back soon!
            </div>
          ) : (
            <div className="courses-grid">
              {browseCourses.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEnroll={handleEnroll}
                />
              ))}
            </div>
          )}
        </section>

      </main>

      {/* ── toast ─────────────────────────────────────────────── */}
      {toastMsg && <div className="ds-toast">{toastMsg}</div>}
    </>
  );
}
`;

/* ── write file ──────────────────────────────────────────────── */
fs.mkdirSync(TARGET_DIR, { recursive: true });
fs.writeFileSync(TARGET_FILE, PAGE_SOURCE, "utf8");

console.log("✅  Dashboard extras written to:");
console.log("   ", TARGET_FILE);
console.log("");
console.log("Sections added:");
console.log("  • 🔔 Notifications  – green (approved) / red (rejected) alerts");
console.log("  • 📈 My Courses     – progress bars with yellow fill");
console.log("  • 🎓 Browse Courses – published courses + Enroll Now button");
