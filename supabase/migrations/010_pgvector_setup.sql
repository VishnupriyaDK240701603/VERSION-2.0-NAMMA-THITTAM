-- Phase 10: pgvector setup for RAG chatbot
-- Run in App DB SQL editor

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Add embedding column to schemes table (384 dimensions for MiniLM)
ALTER TABLE schemes 
ADD COLUMN IF NOT EXISTS embedding vector(384);

-- Create index for fast similarity search
CREATE INDEX IF NOT EXISTS schemes_embedding_idx 
ON schemes USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Function to search similar schemes (filtered by eligible IDs)
CREATE OR REPLACE FUNCTION search_similar_schemes(
  query_embedding vector(384),
  eligible_scheme_ids UUID[],
  match_count INT DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  similarity FLOAT
)
LANGUAGE SQL STABLE
AS $$
  SELECT 
    id,
    1 - (embedding <=> query_embedding) AS similarity
  FROM schemes
  WHERE 
    id = ANY(eligible_scheme_ids)
    AND embedding IS NOT NULL
    AND is_active = true
  ORDER BY embedding <=> query_embedding
  LIMIT match_count;
$$;
