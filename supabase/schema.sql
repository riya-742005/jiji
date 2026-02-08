-- ============================================================================
-- JIJI BACKEND - SUPABASE SCHEMA
-- ============================================================================
-- This SQL script creates the database schema for Jiji's search & respond flow
-- Copy and paste into Supabase SQL Editor to initialize the database

-- ============================================================================
-- 1. PROFILES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  learning_level VARCHAR(50) DEFAULT 'beginner', -- beginner, intermediate, advanced
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 2. RESOURCES TABLE (PPT, Video, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL, -- 'ppt', 'video', 'article', 'document'
  topic VARCHAR(255) NOT NULL,
  url TEXT NOT NULL, -- URL to storage file or external resource
  storage_path VARCHAR(512), -- Path in Supabase Storage
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 3. QUERIES TABLE (Analytics)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  topic_extracted VARCHAR(255),
  resources_found INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 4. INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_resources_topic ON public.resources(topic);
CREATE INDEX IF NOT EXISTS idx_resources_type ON public.resources(type);
CREATE INDEX IF NOT EXISTS idx_queries_user_id ON public.queries(user_id);
CREATE INDEX IF NOT EXISTS idx_queries_created_at ON public.queries(created_at DESC);

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queries ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
-- Users can view their own profile
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Service role can do anything (for admin operations)
CREATE POLICY profiles_admin_all ON public.profiles
  TO authenticated
  USING (auth.uid() = id OR current_setting('app.current_user_role') = 'admin')
  WITH CHECK (auth.uid() = id OR current_setting('app.current_user_role') = 'admin');

-- RESOURCES POLICIES
-- Resources are public readable (learning content should be accessible)
CREATE POLICY resources_select_all ON public.resources
  FOR SELECT USING (true);

-- Only admins can insert resources
CREATE POLICY resources_insert_admin ON public.resources
  FOR INSERT WITH CHECK (current_setting('app.current_user_role') = 'admin');

-- Only admins can update/delete resources
CREATE POLICY resources_update_admin ON public.resources
  FOR UPDATE USING (current_setting('app.current_user_role') = 'admin')
  WITH CHECK (current_setting('app.current_user_role') = 'admin');

CREATE POLICY resources_delete_admin ON public.resources
  FOR DELETE USING (current_setting('app.current_user_role') = 'admin');

-- QUERIES POLICIES
-- Users can only see their own queries
CREATE POLICY queries_select_own ON public.queries
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert queries (save their own searches)
CREATE POLICY queries_insert_own ON public.queries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 6. SAMPLE DATA (for testing/demo)
-- ============================================================================

-- Insert sample profile
INSERT INTO public.profiles (id, email, name, learning_level)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'demo@jiji.ai',
  'Demo User',
  'intermediate'
) ON CONFLICT (id) DO NOTHING;

-- Insert sample resources
INSERT INTO public.resources (title, description, type, topic, url, storage_path)
VALUES
(
  'RAG Explained',
  'Comprehensive guide to Retrieval Augmented Generation including how it works, benefits, and implementation patterns.',
  'ppt',
  'RAG',
  'https://storage.googleapis.com/jiji-assets/rag-explained.pptx',
  'resources/rag-explained.pptx'
),
(
  'Building LLM Applications',
  'Video tutorial on how to build production-ready LLM applications using modern frameworks.',
  'video',
  'LLM',
  'https://youtube.example.com/llm-applications',
  'resources/llm-applications.mp4'
),
(
  'Vector Embeddings Fundamentals',
  'Learn about vector embeddings, similarity search, and semantic understanding for machine learning.',
  'ppt',
  'Embedding',
  'https://storage.googleapis.com/jiji-assets/embeddings-fundamentals.pptx',
  'resources/embeddings-fundamentals.pptx'
),
(
  'RAG System Architecture',
  'Deep dive into RAG system architecture, components, and best practices for production deployments.',
  'video',
  'RAG',
  'https://youtube.example.com/rag-architecture',
  'resources/rag-architecture.mp4'
),
(
  'Natural Language Processing Basics',
  'Foundational concepts in NLP including tokenization, embeddings, and language models.',
  'article',
  'NLP',
  'https://jiji.ai/docs/nlp-basics',
  'resources/nlp-basics.md'
) ON CONFLICT DO NOTHING;

-- Insert sample queries
INSERT INTO public.queries (user_id, query_text, topic_extracted, resources_found)
VALUES
(
  '550e8400-e29b-41d4-a716-446655440000',
  'Explain RAG',
  'RAG',
  2
),
(
  '550e8400-e29b-41d4-a716-446655440000',
  'How to build LLM applications',
  'LLM',
  1
) ON CONFLICT DO NOTHING;

-- ============================================================================
-- 7. STORAGE BUCKETS (Manual setup in UI)
-- ============================================================================
-- Create via Supabase UI:
-- 1. Create public bucket: 'resources'
-- 2. Upload PPT and Video files
-- 3. Make files public or use signed URLs

-- ============================================================================
-- NOTES FOR DEVELOPER
-- ============================================================================
-- 1. Replace auth.uid() checks with your actual authentication system
-- 2. Update URLs in sample data to point to your actual storage
-- 3. For demo mode without auth: use service role key
-- 4. RLS must be enabled for production use
-- 5. Adjust policies based on your specific security requirements
