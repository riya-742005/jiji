-- ============================================================================
-- QUICK SETUP SCRIPT - Run this in Supabase SQL Editor
-- ============================================================================

-- First, paste and run schema.sql to create all tables and policies

-- Then, verify data was inserted:
SELECT * FROM public.profiles;
SELECT * FROM public.resources;
SELECT * FROM public.queries;

-- Check indexes were created:
SELECT indexname FROM pg_indexes WHERE tablename IN ('profiles', 'resources', 'queries');

-- Verify RLS is enabled:
SELECT tablename, rowsecurity FROM pg_tables 
WHERE tablename IN ('profiles', 'resources', 'queries');

-- ============================================================================
-- STORAGE SETUP (Manual via Supabase Dashboard)
-- ============================================================================
-- 1. Go to Storage in Supabase Dashboard
-- 2. Create public bucket named "resources"
-- 3. Create folders: ppt/, video/
-- 4. Upload sample files:
--    - rag-explained.pptx
--    - llm-applications.mp4
-- 5. Make files public or use signed URLs
-- 6. Copy public URLs to resources table

-- ============================================================================
-- ENVIRONMENT VARIABLES NEEDED
-- ============================================================================
-- Get these from Supabase Project Settings:
-- - SUPABASE_URL: Project URL
-- - SUPABASE_ANON_KEY: Anonymous/Public key
-- - SUPABASE_SERVICE_KEY: Service role key (for admin operations)
