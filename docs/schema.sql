-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  avatar_url TEXT,
  pin_hash TEXT NOT NULL, -- Bcrypt hash of profile PIN
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Master PIN Table (Single row)
CREATE TABLE master_pin (
  id INT PRIMARY KEY DEFAULT 1,
  pin_hash TEXT NOT NULL, -- Bcrypt hash of Master PIN
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- 3. Providers Table (Encrypted API keys)
CREATE TABLE providers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- e.g., "OpenRouter", "Gemini"
  base_url TEXT NOT NULL,
  api_key_encrypted TEXT NOT NULL, -- AES encrypted
  models TEXT[] DEFAULT '{}', -- Array of model IDs
  type TEXT NOT NULL DEFAULT 'chat', -- chat, image, embedding
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Folders Table
CREATE TABLE folders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Chats Table
CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'New Chat',
  provider_id UUID REFERENCES providers(id) ON DELETE SET NULL,
  model_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Messages Table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- user, assistant, system
  content TEXT NOT NULL,
  file_attachments JSONB DEFAULT '[]', -- Array of file metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Profile Memory Table
CREATE TABLE profile_memory (
  profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  memory_text TEXT DEFAULT '',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Profile Settings Table
CREATE TABLE profile_settings (
  profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'light', -- light, dark, amoled, neon
  default_provider_id UUID REFERENCES providers(id) ON DELETE SET NULL,
  default_model_id TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Files Table (Metadata for uploads)
CREATE TABLE files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_path TEXT NOT NULL, -- Supabase Storage path
  file_type TEXT NOT NULL,
  size_bytes BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security (RLS) Policies
-- Note: Actual RLS implementation depends on how auth is handled.
-- Since we use custom PIN auth, the backend will handle authorization
-- and use a service role key or custom JWT claims to access Supabase.
-- For now, we enable RLS but allow access for authenticated service role.

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
