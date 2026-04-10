-- PostgreSQL automatically lowercased the column names during the first setup.
-- The Supabase JavaScript client uses strict case-sensitive matching for JSON.
-- Please execute this script in your Supabase SQL Editor to apply exact camelCase formatting.

ALTER TABLE public.courses RENAME COLUMN joincode TO "joinCode";
ALTER TABLE public.courses RENAME COLUMN createdat TO "createdAt";

ALTER TABLE public.tests RENAME COLUMN lecturecontent TO "lectureContent";
ALTER TABLE public.tests RENAME COLUMN questionbank TO "questionBank";
ALTER TABLE public.tests RENAME COLUMN questionsperstudent TO "questionsPerStudent";
ALTER TABLE public.tests RENAME COLUMN ispublished TO "isPublished";
ALTER TABLE public.tests RENAME COLUMN createdat TO "createdAt";

ALTER TABLE public.submissions RENAME COLUMN assignedquestions TO "assignedQuestions";
ALTER TABLE public.submissions RENAME COLUMN totalquestions TO "totalQuestions";
ALTER TABLE public.submissions RENAME COLUMN timetaken TO "timeTaken";
ALTER TABLE public.submissions RENAME COLUMN tabswitches TO "tabSwitches";
ALTER TABLE public.submissions RENAME COLUMN flagreason TO "flagReason";
ALTER TABLE public.submissions RENAME COLUMN startedat TO "startedAt";
ALTER TABLE public.submissions RENAME COLUMN submittedat TO "submittedAt";

ALTER TABLE public.users RENAME COLUMN isactive TO "isActive";
ALTER TABLE public.users RENAME COLUMN createdat TO "createdAt";
