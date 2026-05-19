const fs = require("fs");
const path = require("path");

const sql = `
-- ============================================================
-- CHAMPIONS ACADEMY — SUPABASE SCHEMA
-- Run this in: Supabase Dashboard > SQL Editor > New Query
-- ============================================================


-- ============================================================
-- 1. TABLES
-- ============================================================

-- PROFILES
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null,
  email         text not null,
  phone         text,
  role          text not null default 'student' check (role in ('student','admin','instructor')),
  avatar_url    text,
  bio           text,
  created_at    timestamptz default now()
);

-- COURSES
create table if not exists public.courses (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  thumbnail_url text,
  color         text default '#1a56db',
  price         numeric(10,2) not null default 0,
  is_published  boolean default false,
  instructor_id uuid references public.profiles(id) on delete set null,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- LESSONS
create table if not exists public.lessons (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid not null references public.courses(id) on delete cascade,
  title         text not null,
  description   text,
  video_url     text,
  duration_secs int default 0,
  position      int default 1,
  is_free       boolean default false,
  created_at    timestamptz default now()
);

-- ENROLLMENTS
create table if not exists public.enrollments (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.profiles(id) on delete cascade,
  course_id     uuid not null references public.courses(id) on delete cascade,
  enrolled_at   timestamptz default now(),
  completed_at  timestamptz,
  unique (student_id, course_id)
);

-- LESSON PROGRESS
create table if not exists public.lesson_progress (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.profiles(id) on delete cascade,
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  course_id     uuid not null references public.courses(id) on delete cascade,
  completed     boolean default false,
  completed_at  timestamptz,
  unique (student_id, lesson_id)
);


-- ============================================================
-- 2. ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles        enable row level security;
alter table public.courses         enable row level security;
alter table public.lessons         enable row level security;
alter table public.enrollments     enable row level security;
alter table public.lesson_progress enable row level security;

-- PROFILES
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- COURSES
create policy "Published courses are viewable by everyone"
  on public.courses for select using (is_published = true);

create policy "Admins can view all courses"
  on public.courses for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can insert courses"
  on public.courses for insert with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can update courses"
  on public.courses for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete courses"
  on public.courses for delete using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- LESSONS
create policy "Lessons for published courses are viewable by everyone"
  on public.lessons for select using (
    exists (select 1 from public.courses where id = course_id and is_published = true)
  );

create policy "Admins can manage all lessons"
  on public.lessons for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ENROLLMENTS
create policy "Students can view their own enrollments"
  on public.enrollments for select using (auth.uid() = student_id);

create policy "Students can enroll themselves"
  on public.enrollments for insert with check (auth.uid() = student_id);

create policy "Admins can view all enrollments"
  on public.enrollments for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- LESSON PROGRESS
create policy "Students can view their own progress"
  on public.lesson_progress for select using (auth.uid() = student_id);

create policy "Students can insert their own progress"
  on public.lesson_progress for insert with check (auth.uid() = student_id);

create policy "Students can update their own progress"
  on public.lesson_progress for update using (auth.uid() = student_id);

create policy "Admins can view all progress"
  on public.lesson_progress for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );


-- ============================================================
-- 3. SEED DATA — 12 UNPUBLISHED COURSES
-- ============================================================

insert into public.courses (title, description, color, price, is_published) values
  ('Sprint Mastery',        'Build explosive speed from the ground up with elite sprint drills and technique breakdowns.',            '#ef4444', 49.99,  false),
  ('Strength Foundations',  'A progressive powerlifting program for athletes who want raw, functional strength.',                     '#f97316', 59.99,  false),
  ('Mental Toughness',      'Train your mind like you train your body. Resilience, focus, and peak-performance psychology.',          '#8b5cf6', 39.99,  false),
  ('Nutrition for Athletes','Fuel strategies, meal timing, and macro planning tailored for high-performance sport.',                  '#10b981', 44.99,  false),
  ('Agility & Footwork',    'Ladder drills, cone work, and reactive training to sharpen your movement patterns.',                    '#06b6d4', 49.99,  false),
  ('Endurance Blueprint',   'Structured aerobic and anaerobic conditioning for long-course athletes and team-sport players.',         '#1a56db', 54.99,  false),
  ('Recovery Science',      'Sleep protocols, mobility work, cold therapy, and everything between sessions that makes champions.',   '#64748b', 34.99,  false),
  ('Olympic Lifting 101',   'Learn the snatch and clean & jerk with step-by-step video coaching and mobility pre-work.',             '#f59e0b', 69.99,  false),
  ('Combat Conditioning',   'Fight-camp style fitness: circuits, intervals, and sport-specific drills for combat athletes.',          '#dc2626', 59.99,  false),
  ('Youth Athlete Program', 'Age-appropriate strength and movement training for young athletes aged 10–17.',                         '#0ea5e9', 29.99,  false),
  ('Team Sports Fitness',   'Position-specific conditioning for football, basketball, and rugby players.',                           '#16a34a', 49.99,  false),
  ('Championship Mindset',  'The habits, routines, and belief systems of world-class performers — studied and applied.',              '#7c3aed', 39.99,  false);


-- ============================================================
-- 4. ADMIN SETUP INSTRUCTIONS
-- ============================================================
-- To create your first admin account:
--
-- STEP 1: Register normally via /register with your admin email.
--
-- STEP 2: Run this query (replace with your actual email):
--
--   update public.profiles
--   set role = 'admin'
--   where email = 'your-admin@email.com';
--
-- STEP 3: Log in at /admin/login — role check will now pass.
--
-- To publish a course when ready:
--   update public.courses set is_published = true where title = 'Course Title';
-- ============================================================
`.trim();

const filePath = "supabase-schema.sql";
fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
fs.writeFileSync(filePath, sql, "utf8");
console.log(`✅ Created: ${filePath}`);
console.log("\n🎉 SUB-STEP 1e4 complete: supabase-schema.sql created.");
console.log("👉 Next: Open Supabase Dashboard > SQL Editor > paste & run the file.");
