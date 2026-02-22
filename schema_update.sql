-- Drop the existing foreign key constraint if it exists (for safety)
ALTER TABLE public.feedback DROP CONSTRAINT IF EXISTS feedback_attendee_id_fkey;

-- Make attendee_id nullable since it's now an independent form
ALTER TABLE public.feedback ALTER COLUMN attendee_id DROP NOT NULL;

-- If you deleted the tables and are recreating them from scratch:
/*
CREATE TABLE public.attendees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    event_code TEXT,
    location TEXT,
    check_in_time TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    attendee_id UUID REFERENCES public.attendees(id) ON DELETE CASCADE, -- keeping reference optional
    rating INTEGER NOT NULL,
    comments TEXT,
    recommend BOOLEAN,
    experience_questions JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
*/
