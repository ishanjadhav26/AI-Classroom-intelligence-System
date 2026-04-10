-- Supabase Setup Script for AI Classroom Intelligence System
-- You MUST run this script in your Supabase SQL Editor manually because your database password was not provided to run this automatically.

CREATE TABLE IF NOT EXISTS public.users (
  _id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT CHECK (role IN ('admin', 'teacher', 'student')) DEFAULT 'student',
  avatar TEXT DEFAULT '',
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.courses (
  _id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT,
  joinCode TEXT UNIQUE,
  teacher_id UUID REFERENCES public.users(_id) ON DELETE CASCADE,
  students UUID[] DEFAULT '{}',
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.tests (
  _id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  course_id UUID REFERENCES public.courses(_id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES public.users(_id) ON DELETE CASCADE,
  lectureContent TEXT,
  questionBank JSONB DEFAULT '[]',
  questionsPerStudent INT DEFAULT 10,
  difficulty TEXT DEFAULT 'mixed',
  duration INT DEFAULT 30,
  isPublished BOOLEAN DEFAULT false,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.submissions (
  _id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  test_id UUID REFERENCES public.tests(_id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.users(_id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(_id) ON DELETE CASCADE,
  assignedQuestions JSONB DEFAULT '[]',
  totalQuestions INT DEFAULT 0,
  answers JSONB DEFAULT '[]',
  score INT DEFAULT 0,
  percentage INT DEFAULT 0,
  timeTaken INT DEFAULT 0,
  tabSwitches INT DEFAULT 0,
  flagged BOOLEAN DEFAULT false,
  flagReason TEXT DEFAULT '',
  status TEXT CHECK (status IN ('in_progress', 'submitted')) DEFAULT 'in_progress',
  startedAt TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
  submittedAt TIMESTAMP WITH TIME ZONE
);

-- Enable Realtime for all tables
alter publication supabase_realtime add table public.users;
alter publication supabase_realtime add table public.courses;
alter publication supabase_realtime add table public.tests;
alter publication supabase_realtime add table public.submissions;
