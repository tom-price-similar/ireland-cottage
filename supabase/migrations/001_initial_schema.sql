-- Enums
CREATE TYPE checklist_type AS ENUM ('check_in', 'check_out');
CREATE TYPE cost_category AS ENUM ('materials', 'trades', 'furnishing', 'maintenance', 'utilities', 'other');
CREATE TYPE quiz_response_type AS ENUM ('purchase', 'diy', 'cosmetic', 'structural');
CREATE TYPE priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE todo_status AS ENUM ('todo', 'in_progress', 'done');
CREATE TYPE todo_category AS ENUM ('purchase', 'diy', 'cosmetic', 'structural', 'admin', 'other');
CREATE TYPE todo_source AS ENUM ('manual', 'quiz');

-- Profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  display_name text NOT NULL,
  family_name text NOT NULL,
  email text NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, family_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'family_name', ''),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Allowed emails (whitelist for who can log in)
CREATE TABLE allowed_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  family_name text NOT NULL,
  display_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Checklists
CREATE TABLE checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type checklist_type NOT NULL,
  items jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Checklist completions
CREATE TABLE checklist_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id uuid NOT NULL REFERENCES checklists ON DELETE CASCADE,
  completed_by uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  type checklist_type NOT NULL,
  completed_items jsonb NOT NULL DEFAULT '[]',
  notes text,
  completed_at timestamptz DEFAULT now()
);

-- Costs
CREATE TABLE costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  added_by uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  amount decimal NOT NULL,
  description text NOT NULL,
  category cost_category NOT NULL DEFAULT 'other',
  date_spent date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Rooms
CREATE TABLE rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Room photos
CREATE TABLE room_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Quiz responses
CREATE TABLE quiz_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms ON DELETE CASCADE,
  room_photo_id uuid REFERENCES room_photos ON DELETE SET NULL,
  submitted_by uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  description text NOT NULL,
  type quiz_response_type NOT NULL,
  priority priority NOT NULL DEFAULT 'medium',
  auto_created_todo_id uuid,
  created_at timestamptz DEFAULT now()
);

-- Todos
CREATE TABLE todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  added_by uuid NOT NULL REFERENCES profiles ON DELETE CASCADE,
  assigned_to uuid REFERENCES profiles ON DELETE SET NULL,
  status todo_status NOT NULL DEFAULT 'todo',
  priority priority NOT NULL DEFAULT 'medium',
  category todo_category NOT NULL DEFAULT 'other',
  source todo_source NOT NULL DEFAULT 'manual',
  quiz_response_id uuid REFERENCES quiz_responses ON DELETE SET NULL,
  room_id uuid REFERENCES rooms ON DELETE SET NULL,
  completed_by uuid REFERENCES profiles ON DELETE SET NULL,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Add FK from quiz_responses to todos (circular ref)
ALTER TABLE quiz_responses
  ADD CONSTRAINT quiz_responses_auto_created_todo_id_fkey
  FOREIGN KEY (auto_created_todo_id) REFERENCES todos ON DELETE SET NULL;
