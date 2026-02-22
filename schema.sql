-- Create admin table for authentication
CREATE TABLE public.admin (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);

-- Insert a default admin user (change the password later!)
INSERT INTO public.admin (username, password)
VALUES ('admin', 'admin123');

-- Create attendees table
CREATE TABLE public.attendees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    event_code TEXT,
    location TEXT,
    check_in_time TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create feedback table
CREATE TABLE public.feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    attendee_id UUID REFERENCES public.attendees(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL,
    comments TEXT,
    recommend BOOLEAN,
    experience_questions JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Note: In a production Supabase project, you would normally enable RLS on these tables.
-- But since the application uses the Anon Key on the server-side without a Supabase session for the admin logic,
-- we'll leave RLS disabled for now, or you can configure it based on your security needs.
