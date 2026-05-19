#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const TARGET_DIR = path.join(process.cwd(), "app", "admin", "students");
const TARGET_FILE = path.join(TARGET_DIR, "page.js");

const PAGE_CONTENT = `import { redirect } from "next/navigation";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/supabase";
import StudentsTable from "./StudentsTable";

export const metadata = { title: "Students — Admin" };

export default async function AdminStudentsPage() {
  const supabase = createServerComponentClient({ cookies });

  // Guard: redirect if not admin
  const admin = await isAdmin(supabase);
  if (!admin) redirect("/");

  // Fetch all student profiles with enrolled courses count
  const { data: students, error } = await supabase
    .from("profiles")
    .select(\`
      id,
      full_name,
      email,
      phone,
      created_at,
      enrollments (count)
    \`)
    .eq("role", "student")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch students:", error);
  }

  const rows = (students || []).map((s) => ({
    id: s.id,
    name: s.full_name || "—",
    email: s.email || "—",
    phone: s.phone || "—",
    enrolledCount: s.enrollments?.[0]?.count ?? 0,
    dateJoined: s.created_at,
  }));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <p className="mt-1 text-sm text-gray-500">
          {rows.length} student{rows.length !== 1 ? "s" : ""} registered
        </p>
      </div>

      <StudentsTable students={rows} />
    </main>
  );
}
`;

const TABLE_COMPONENT_CONTENT = `"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function StudentsTable({ students }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [query, students]);

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="relative max-w-sm">
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
          <svg
            className="h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
            />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {["Name", "Email", "Phone", "Enrolled Courses", "Date Joined", ""].map(
                (col) => (
                  <th
                    key={col}
                    className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
                  >
                    {col}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-10 text-center text-gray-400"
                >
                  {query ? "No students match your search." : "No students yet."}
                </td>
              </tr>
            ) : (
              filtered.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="whitespace-nowrap px-5 py-3 font-medium text-gray-900">
                    {student.name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                    {student.email}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-600">
                    {student.phone}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-center text-gray-700">
                    {student.enrolledCount}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-gray-500">
                    {formatDate(student.dateJoined)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <Link
                      href={\`/admin/students/\${student.id}\`}
                      className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    >
                      View
                      <svg
                        className="h-3 w-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && query && (
        <p className="text-xs text-gray-400">
          Showing {filtered.length} of {students.length} students
        </p>
      )}
    </div>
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

console.log("\n📦 Setting up admin students list page...\n");

ensureDir(TARGET_DIR);
writeFile(TARGET_FILE, PAGE_CONTENT);
writeFile(path.join(TARGET_DIR, "StudentsTable.js"), TABLE_COMPONENT_CONTENT);

console.log(`
✅ Done! Files created:

  app/admin/students/page.js
    - Server component
    - Redirects non-admins via isAdmin(supabase) from lib/supabase
    - Fetches profiles with role='student' + enrollment count in one query
    - Passes shaped rows to StudentsTable

  app/admin/students/StudentsTable.js
    - Client component
    - Live search filtering by name or email (no round-trip)
    - Table: Name, Email, Phone, Enrolled Courses, Date Joined, View link
    - Each row links to /admin/students/[id]

📋 Prerequisites:
  1. lib/supabase.js must export:
     export async function isAdmin(supabase) {
       // returns true if the current session user has admin role
     }

  2. Supabase tables required:
     - profiles   (id, full_name, email, phone, role, created_at)
     - enrollments (id, student_id / user_id, course_id, ...)

     The query uses:
       enrollments (count)   — Supabase foreign table aggregate
     Adjust the foreign key column name in the select() if your
     enrollments table references profiles via a column other than
     the default (e.g. user_id vs student_id).

  3. @supabase/auth-helpers-nextjs must be installed:
     npm install @supabase/auth-helpers-nextjs
`);
