#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const TARGET_DIR = path.join(process.cwd(), "app", "(student)", "courses", "[id]");
const TARGET_FILE = path.join(TARGET_DIR, "page.js");

const PAGE_CONTENT = `import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import CourseEnrollmentSection from "./CourseEnrollmentSection";

export async function generateMetadata({ params }) {
  const supabase = createServerComponentClient({ cookies });

  const { data: course } = await supabase
    .from("courses")
    .select("title, description")
    .eq("id", params.id)
    .eq("status", "published")
    .single();

  if (!course) return { title: "Course Not Found" };

  return {
    title: course.title,
    description: course.description,
  };
}

export default async function CoursePage({ params }) {
  const supabase = createServerComponentClient({ cookies });

  // Fetch published course by id
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select(\`
      id,
      title,
      description,
      thumbnail,
      price,
      lessons (
        id,
        title,
        order,
        video_url
      )
    \`)
    .eq("id", params.id)
    .eq("status", "published")
    .single();

  if (courseError || !course) {
    notFound();
  }

  // Sort lessons by order
  const lessons = (course.lessons || []).sort((a, b) => a.order - b.order);

  // Get current user session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  let isEnrolled = false;

  if (session?.user) {
    // Check enrollments table for active enrollment
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("id, status")
      .eq("user_id", session.user.id)
      .eq("course_id", params.id)
      .eq("status", "active")
      .single();

    isEnrolled = !!enrollment;
  }

  const firstLesson = lessons[0];

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Course Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Thumbnail */}
            {course.thumbnail && (
              <div className="flex-shrink-0 w-full md:w-80">
                <div className="relative aspect-video rounded-xl overflow-hidden shadow-md">
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            )}

            {/* Course Info */}
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 leading-tight">
                  {course.title}
                </h1>
                {course.description && (
                  <p className="mt-3 text-gray-600 text-base leading-relaxed">
                    {course.description}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Price */}
                <div className="text-2xl font-bold text-gray-900">
                  {course.price > 0
                    ? \`₦\${Number(course.price).toLocaleString("en-NG")}\`
                    : "Free"}
                </div>

                {/* Enrollment CTA */}
                <CourseEnrollmentSection
                  course={course}
                  isLoggedIn={!!session?.user}
                  isEnrolled={isEnrolled}
                  firstLessonId={firstLesson?.id}
                  userEmail={session?.user?.email}
                  userId={session?.user?.id}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons List */}
      <div className="max-w-5xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Course Curriculum
        </h2>

        {lessons.length === 0 ? (
          <p className="text-gray-500">No lessons available yet.</p>
        ) : (
          <ol className="space-y-3">
            {lessons.map((lesson, index) => (
              <li
                key={lesson.id}
                className="flex items-center gap-4 bg-white rounded-lg border border-gray-200 px-5 py-4 shadow-sm"
              >
                {/* Order Badge */}
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-50 text-blue-600 text-sm font-semibold flex items-center justify-center">
                  {lesson.order ?? index + 1}
                </span>

                {/* Lesson Title */}
                <span className="flex-1 text-gray-800 font-medium">
                  {lesson.title}
                </span>

                {/* Video indicator */}
                {lesson.video_url && (
                  <span className="flex-shrink-0 inline-flex items-center gap-1 text-xs text-gray-400">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.752 11.168l-6.518-3.76A1 1 0 007 8.281v7.438a1 1 0 001.234.97l6.518-1.879A1 1 0 0016 13.82v-2.098a1 1 0 00-.748-.965l-.5-.142v.553z"
                      />
                    </svg>
                    Video
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  );
}
`;

const CLIENT_COMPONENT_CONTENT = `"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { initializePayment } from "@/lib/paystack";

export default function CourseEnrollmentSection({
  course,
  isLoggedIn,
  isEnrolled,
  firstLessonId,
  userEmail,
  userId,
}) {
  const router = useRouter();

  // Not logged in
  if (!isLoggedIn) {
    return (
      <Link
        href={\`/login?redirect=/courses/\${course.id}\`}
        className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gray-900 text-white font-semibold text-sm hover:bg-gray-700 transition-colors"
      >
        Login to Enroll
      </Link>
    );
  }

  // Already enrolled
  if (isEnrolled) {
    return (
      <Link
        href={firstLessonId ? \`/dashboard/lessons/\${firstLessonId}\` : "/dashboard"}
        className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-green-600 text-white font-semibold text-sm hover:bg-green-700 transition-colors"
      >
        Continue Learning →
      </Link>
    );
  }

  // Logged in but not enrolled — show Pay Online button
  function handlePayOnline() {
    initializePayment({
      email: userEmail,
      amount: course.price * 100, // Paystack expects amount in kobo
      metadata: {
        course_id: course.id,
        user_id: userId,
      },
      onSuccess: async (response) => {
        try {
          const res = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              reference: response.reference,
              course_id: course.id,
            }),
          });

          if (!res.ok) {
            throw new Error("Payment verification failed");
          }

          router.push("/dashboard");
        } catch (err) {
          console.error("Verification error:", err);
          alert("Payment received but verification failed. Please contact support.");
        }
      },
      onClose: () => {
        // User closed the Paystack popup — do nothing
      },
    });
  }

  return (
    <button
      onClick={handlePayOnline}
      className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
    >
      Pay Online
    </button>
  );
}
`;

// Write files
function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`  ✓ Created: ${path.relative(process.cwd(), filePath)}`);
}

console.log("\n📦 Setting up course page...\n");

// Create page.js
ensureDir(TARGET_DIR);
writeFile(TARGET_FILE, PAGE_CONTENT);

// Create CourseEnrollmentSection.js (client component) in same directory
const CLIENT_FILE = path.join(TARGET_DIR, "CourseEnrollmentSection.js");
writeFile(CLIENT_FILE, CLIENT_COMPONENT_CONTENT);

console.log(`
✅ Done! Files created:

  app/(student)/courses/[id]/page.js
    - Server component
    - Fetches published course + lessons from Supabase
    - Checks session and enrollment status server-side

  app/(student)/courses/[id]/CourseEnrollmentSection.js
    - Client component
    - Handles Paystack popup, payment verification, redirect
    - Shows correct CTA based on auth/enrollment state

📋 Prerequisites:
  1. Supabase tables required:
     - courses  (id, title, description, thumbnail, price, status)
     - lessons  (id, course_id, title, order, video_url)
     - enrollments (id, user_id, course_id, status)

  2. lib/paystack.js must export:
     export function initializePayment({ email, amount, metadata, onSuccess, onClose }) { ... }

  3. /api/verify-payment route must exist and accept:
     POST { reference: string, course_id: string }

  4. @supabase/auth-helpers-nextjs must be installed:
     npm install @supabase/auth-helpers-nextjs

  5. next.config.js must include your thumbnail image domains in images.remotePatterns
`);
