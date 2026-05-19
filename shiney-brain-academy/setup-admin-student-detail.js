#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const TARGET_DIR = path.join(process.cwd(), "app", "admin", "students", "[id]");
const TARGET_FILE = path.join(TARGET_DIR, "page.js");

const PAGE_CONTENT = `import { notFound, redirect } from "next/navigation";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/supabase";
import StudentDetailClient from "./StudentDetailClient";

export async function generateMetadata({ params }) {
  const supabase = createServerComponentClient({ cookies });
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", params.id)
    .single();
  return { title: profile ? \`\${profile.full_name || profile.email} — Admin\` : "Student" };
}

export default async function AdminStudentDetailPage({ params }) {
  const supabase = createServerComponentClient({ cookies });

  // Guard: admin only
  const admin = await isAdmin(supabase);
  if (!admin) redirect("/");

  // Fetch student profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, created_at")
    .eq("id", params.id)
    .eq("role", "student")
    .single();

  if (profileError || !profile) notFound();

  // Fetch enrollments with course info
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select(\`
      id,
      status,
      enrolled_at,
      courses (
        id,
        title
      )
    \`)
    .eq("student_id", params.id)
    .order("enrolled_at", { ascending: false });

  // Fetch published courses for manual enroll modal
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title")
    .eq("status", "published")
    .order("title", { ascending: true });

  return (
    <StudentDetailClient
      profile={profile}
      enrollments={enrollments || []}
      courses={courses || []}
    />
  );
}
`;

const CLIENT_COMPONENT_CONTENT = `"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const STATUS_STYLES = {
  active:    "bg-green-100 text-green-700",
  suspended: "bg-yellow-100 text-yellow-700",
  rejected:  "bg-red-100 text-red-700",
};

function StatusBadge({ status }) {
  return (
    <span
      className={\`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize \${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600"
      }\`}
    >
      {status}
    </span>
  );
}

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-NG", {
    year: "numeric", month: "short", day: "numeric",
  });
}

// ── Status dropdown per enrollment row ───────────────────────────────────────
function StatusDropdown({ enrollmentId, current, onChanged }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const statuses = ["active", "suspended", "rejected"];

  async function changeStatus(next) {
    setOpen(false);
    if (next === current) return;
    startTransition(async () => {
      const res = await fetch("/api/enrollment-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollment_id: enrollmentId, status: next }),
      });
      if (res.ok) onChanged();
    });
  }

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={pending}
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
      >
        {pending ? "Saving…" : "Change Status"}
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-36 rounded-lg border border-gray-200 bg-white shadow-lg">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => changeStatus(s)}
                className={\`flex w-full items-center gap-2 px-3 py-2 text-left text-xs capitalize hover:bg-gray-50 \${
                  s === current ? "font-semibold text-blue-600" : "text-gray-700"
                }\`}
              >
                <span className={\`h-2 w-2 rounded-full \${
                  s === "active" ? "bg-green-500" : s === "suspended" ? "bg-yellow-500" : "bg-red-500"
                }\`} />
                {s}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Manual Enroll Modal ───────────────────────────────────────────────────────
function ManualEnrollModal({ studentId, courses, onClose, onSuccess }) {
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!courseId) { setError("Please select a course."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/manual-enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: studentId, course_id: courseId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enrollment failed");
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Manually Enroll in Course</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">— Select a course —</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {loading ? "Enrolling…" : "Enroll Student"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Client Component ─────────────────────────────────────────────────────
export default function StudentDetailClient({ profile, enrollments: initial, courses }) {
  const router = useRouter();
  const [enrollments, setEnrollments] = useState(initial);
  const [showModal, setShowModal] = useState(false);

  function refresh() {
    router.refresh();
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back */}
      <Link
        href="/admin/students"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        All Students
      </Link>

      {/* Profile Card */}
      <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{profile.full_name || "Unnamed"}</h1>
            <dl className="mt-3 space-y-1 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <dt className="font-medium text-gray-500 w-12">Email</dt>
                <dd>{profile.email || "—"}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="font-medium text-gray-500 w-12">Phone</dt>
                <dd>{profile.phone || "—"}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="font-medium text-gray-500 w-12">Joined</dt>
                <dd>{formatDate(profile.created_at)}</dd>
              </div>
            </dl>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex-shrink-0 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Manually Enroll in Course
          </button>
        </div>
      </div>

      {/* Enrollments Table */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">
          Enrollments
          <span className="ml-2 text-sm font-normal text-gray-400">({enrollments.length})</span>
        </h2>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {["Course", "Status", "Enrolled At", "Actions"].map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {enrollments.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-gray-400">
                  No enrollments yet.
                </td>
              </tr>
            ) : (
              enrollments.map((enrollment) => (
                <tr key={enrollment.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900">
                    {enrollment.courses?.title || "—"}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={enrollment.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-500">
                    {formatDate(enrollment.enrolled_at)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <StatusDropdown
                      enrollmentId={enrollment.id}
                      current={enrollment.status}
                      onChanged={refresh}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Enroll Modal */}
      {showModal && (
        <ManualEnrollModal
          studentId={profile.id}
          courses={courses}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); refresh(); }}
        />
      )}
    </main>
  );
}
`;

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`  ✓ Created: ${path.relative(process.cwd(), filePath)}`);
}

console.log("\n📦 Setting up admin student detail page...\n");

ensureDir(TARGET_DIR);
writeFile(TARGET_FILE, PAGE_CONTENT);
writeFile(path.join(TARGET_DIR, "StudentDetailClient.js"), CLIENT_COMPONENT_CONTENT);

console.log(`
✅ Done! Files created:

  app/admin/students/[id]/page.js
    - Server component
    - Redirects non-admins via isAdmin(supabase)
    - 404s if profile not found or not a student
    - Fetches profile, enrollments (with course titles), and
      published courses in parallel server-side

  app/admin/students/[id]/StudentDetailClient.js
    - Client component
    - Profile card: full_name, email, phone, date joined
    - Enrollments table: Course, Status badge, Enrolled At, Actions
    - Status dropdown: PATCH /api/enrollment-status then router.refresh()
    - "Manually Enroll in Course" button opens modal with course select
    - Modal POSTs to /api/manual-enroll, closes and refreshes on success

📋 Prerequisites:
  1. lib/supabase.js must export:
     export async function isAdmin(supabase) { ... }

  2. Supabase tables required:
     - profiles     (id, full_name, email, phone, role, created_at)
     - enrollments  (id, student_id, course_id, status, enrolled_at)
     - courses      (id, title, status)

  3. API routes expected:
     PATCH /api/enrollment-status  { enrollment_id, status }
     POST  /api/manual-enroll      { student_id, course_id }

  4. @supabase/auth-helpers-nextjs must be installed:
     npm install @supabase/auth-helpers-nextjs
`);
