#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const TARGET_DIR = path.join(process.cwd(), "app", "api", "verify-payment");
const TARGET_FILE = path.join(TARGET_DIR, "route.js");

const ROUTE_CONTENT = `import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { verifyPayment } from "@/lib/paystack";

export async function POST(request) {
  try {
    const body = await request.json();
    const { reference, course_id, student_id } = body;

    if (!reference || !course_id || !student_id) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: reference, course_id, student_id" },
        { status: 400 }
      );
    }

    // Verify payment with Paystack
    const payment = await verifyPayment(reference);

    if (!payment || payment.status !== "success") {
      return NextResponse.json(
        { success: false, error: "Payment verification failed or payment was not successful" },
        { status: 402 }
      );
    }

    const supabase = createRouteHandlerClient({ cookies });

    // Check for existing enrollment to avoid duplicates
    const { data: existing } = await supabase
      .from("enrollments")
      .select("id")
      .eq("student_id", student_id)
      .eq("course_id", course_id)
      .single();

    if (existing) {
      // Already enrolled — idempotent success
      return NextResponse.json({ success: true, enrolled: true, duplicate: true });
    }

    // Insert enrollment record
    const { error: insertError } = await supabase.from("enrollments").insert({
      student_id,
      course_id,
      status: "active",
      payment_type: "paystack",
      payment_reference: reference,
      enrolled_at: new Date().toISOString(),
    });

    if (insertError) {
      console.error("Enrollment insert error:", insertError);
      return NextResponse.json(
        { success: false, error: "Failed to create enrollment" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, enrolled: true });
  } catch (err) {
    console.error("verify-payment route error:", err);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
`;

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`  ✓ Created: ${path.relative(process.cwd(), filePath)}`);
}

console.log("\n📦 Setting up verify-payment API route...\n");

ensureDir(TARGET_DIR);
writeFile(TARGET_FILE, ROUTE_CONTENT);

console.log(`
✅ Done! File created:

  app/api/verify-payment/route.js
    - POST handler accepting { reference, course_id, student_id }
    - Validates all required fields before proceeding
    - Calls verifyPayment(reference) from lib/paystack.js
    - Guards against duplicate enrollments (idempotent)
    - Inserts into enrollments with status='active', payment_type='paystack'
    - Returns { success: true } or { success: false, error: string }

📋 Prerequisites:
  1. lib/paystack.js must export:
     export async function verifyPayment(reference) {
       // calls https://api.paystack.co/transaction/verify/:reference
       // returns { status: "success" | "failed", ... } or null
     }

  2. Supabase enrollments table columns expected:
     - student_id
     - course_id
     - status          (text, e.g. 'active')
     - payment_type    (text, e.g. 'paystack')
     - payment_reference (text)
     - enrolled_at     (timestamptz)

  3. @supabase/auth-helpers-nextjs must be installed:
     npm install @supabase/auth-helpers-nextjs
`);
