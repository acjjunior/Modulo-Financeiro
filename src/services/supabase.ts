import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://fjtuyfqjgfzkgypurjbt.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqdHV5ZnFqZ2Z6a2d5cHVyamJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNTczNjMsImV4cCI6MjA5MzczMzM2M30.lyNXuMYsagbRWpatrhBkcQ36BieG_g7q7XIK95l5eto';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
