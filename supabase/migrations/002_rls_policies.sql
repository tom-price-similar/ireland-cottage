-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE allowed_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Profiles: authenticated users can read all, update their own
CREATE POLICY "Profiles are viewable by authenticated users" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Allowed emails: only readable by service role (handled by default)
CREATE POLICY "Allowed emails readable by authenticated" ON allowed_emails
  FOR SELECT TO authenticated USING (true);

-- Checklists: readable by authenticated
CREATE POLICY "Checklists are viewable by authenticated users" ON checklists
  FOR SELECT TO authenticated USING (true);

-- Checklist completions: readable by all authenticated, insertable by authenticated
CREATE POLICY "Checklist completions are viewable by authenticated users" ON checklist_completions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert checklist completions" ON checklist_completions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = completed_by);

-- Costs: readable by all authenticated, insert/update/delete own
CREATE POLICY "Costs are viewable by authenticated users" ON costs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own costs" ON costs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = added_by);

CREATE POLICY "Users can update their own costs" ON costs
  FOR UPDATE TO authenticated USING (auth.uid() = added_by);

CREATE POLICY "Users can delete their own costs" ON costs
  FOR DELETE TO authenticated USING (auth.uid() = added_by);

-- Rooms: readable by authenticated
CREATE POLICY "Rooms are viewable by authenticated users" ON rooms
  FOR SELECT TO authenticated USING (true);

-- Room photos: readable by authenticated
CREATE POLICY "Room photos are viewable by authenticated users" ON room_photos
  FOR SELECT TO authenticated USING (true);

-- Quiz responses: readable by all authenticated, insert own
CREATE POLICY "Quiz responses are viewable by authenticated users" ON quiz_responses
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own quiz responses" ON quiz_responses
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = submitted_by);

-- Todos: readable by all authenticated, insert own, update any (status changes), delete own
CREATE POLICY "Todos are viewable by authenticated users" ON todos
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own todos" ON todos
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = added_by);

CREATE POLICY "Authenticated users can update any todo" ON todos
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Users can delete their own todos" ON todos
  FOR DELETE TO authenticated USING (auth.uid() = added_by);
