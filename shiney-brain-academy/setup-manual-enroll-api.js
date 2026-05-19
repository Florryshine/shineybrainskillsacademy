const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'app/api/manual-enroll/route.js');
fs.mkdirSync(path.dirname(filePath), { recursive: true });

const content = `import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student_id, course_id, admin_note } = await request.json();

    if (!student_id || !course_id) {
      return NextResponse.json({ error: 'student_id and course_id are required' }, { status: 400 });
    }

    await db.query(
      \`INSERT INTO enrollments (student_id, course_id, status, payment_type, admin_note, enrolled_at)
       VALUES (?, ?, 'active', 'admin_granted', ?, NOW())\`,
      [student_id, course_id, admin_note || null]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Manual enroll error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

fs.writeFileSync(filePath, content);
console.log('Created:', filePath);
