-- ==========================================
-- INNOVATION LABS PLATFORM - INITIAL SCHEMA
-- ==========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- ENUMS
-- ==========================================
CREATE TYPE user_role AS ENUM ('student', 'admin', 'team_member', 'freelancer');

CREATE TYPE project_status AS ENUM (
  'requirement_received', 'consultation', 'quotation_sent', 'negotiation', 
  'approved', 'planning', 'development', 'testing', 'documentation', 
  'delivery', 'completed', 'cancelled'
);

CREATE TYPE lead_status AS ENUM (
  'requirement_received', 'consultation_scheduled', 'quotation_sent', 
  'negotiation', 'approved', 'rejected'
);

CREATE TYPE project_type AS ENUM (
  'mini_project', 'major_project', 'hackathon_project', 'custom_solution'
);

CREATE TYPE project_category AS ENUM (
  'ai_ml', 'web_development', 'mobile_development', 'iot', 'cybersecurity', 'other'
);

CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'overdue', 'refunded');

CREATE TYPE payment_type AS ENUM ('advance', 'final', 'milestone', 'other');

CREATE TYPE quotation_status AS ENUM ('draft', 'sent', 'approved', 'rejected', 'revised');

CREATE TYPE milestone_status AS ENUM ('pending', 'in_progress', 'completed', 'skipped');

CREATE TYPE notification_type AS ENUM (
  'project_update', 'quotation_update', 'payment_update', 'deliverable_upload', 
  'message_received', 'lead_update', 'general'
);

-- ==========================================
-- TABLES
-- ==========================================

-- 1. PROFILES
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'student',
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  college TEXT,
  avatar_url TEXT,
  expertise TEXT[],
  bio TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. LEADS
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  project_type project_type NOT NULL,
  category project_category NOT NULL,
  custom_category TEXT,
  description TEXT,
  status lead_status NOT NULL DEFAULT 'requirement_received',
  notes TEXT,
  follow_up_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PROJECTS
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  project_name TEXT NOT NULL,
  description TEXT,
  status project_status NOT NULL DEFAULT 'requirement_received',
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  category project_category NOT NULL,
  project_type project_type NOT NULL,
  tech_stack TEXT[],
  estimated_delivery TIMESTAMPTZ,
  actual_delivery TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. MILESTONES
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status milestone_status NOT NULL DEFAULT 'pending',
  sort_order INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. QUOTATIONS
CREATE TABLE quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  breakdown JSONB,
  status quotation_status NOT NULL DEFAULT 'draft',
  notes TEXT,
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PAYMENTS
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  quotation_id UUID REFERENCES quotations(id) ON DELETE SET NULL,
  amount NUMERIC(10, 2) NOT NULL,
  payment_type payment_type NOT NULL,
  status payment_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  receipt_url TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. DELIVERABLES
CREATE TABLE deliverables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  version TEXT NOT NULL DEFAULT '1.0',
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. MESSAGES
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  attachments JSONB,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. ACTIVITIES
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  activity TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. NOTIFICATIONS
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type notification_type NOT NULL DEFAULT 'general',
  is_read BOOLEAN NOT NULL DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. TEAM ASSIGNMENTS
CREATE TABLE team_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- 12. CONTACT MESSAGES
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- INDEXES
-- ==========================================
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_leads_student_id ON leads(student_id);
CREATE INDEX idx_projects_student_id ON projects(student_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_milestones_project_id ON milestones(project_id);
CREATE INDEX idx_quotations_project_id ON quotations(project_id);
CREATE INDEX idx_payments_project_id ON payments(project_id);
CREATE INDEX idx_deliverables_project_id ON deliverables(project_id);
CREATE INDEX idx_messages_project_id ON messages(project_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_team_assignments_user_id ON team_assignments(user_id);

-- ==========================================
-- FUNCTIONS & TRIGGERS
-- ==========================================

-- Trigger to automatically update 'updated_at' columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_quotations_updated_at BEFORE UPDATE ON quotations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to get user role securely
CREATE OR REPLACE FUNCTION get_user_role(p_user_id UUID)
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = p_user_id;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Function to check if user is assigned to a project
CREATE OR REPLACE FUNCTION is_assigned_to_project(p_user_id UUID, p_project_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM team_assignments 
    WHERE user_id = p_user_id AND project_id = p_project_id
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Automatic user creation from auth.users
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'student'::user_role)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Trigger to notify on new message
CREATE OR REPLACE FUNCTION notify_on_new_message()
RETURNS TRIGGER AS $$
DECLARE
  v_project_name TEXT;
  v_student_id UUID;
  v_sender_role user_role;
BEGIN
  SELECT project_name, student_id INTO v_project_name, v_student_id FROM projects WHERE id = NEW.project_id;
  SELECT role INTO v_sender_role FROM profiles WHERE id = NEW.sender_id;

  -- If a team member/admin/freelancer sent the message, notify the student
  IF v_sender_role != 'student' THEN
    INSERT INTO notifications (user_id, title, message, type, link)
    VALUES (
      v_student_id, 
      'New Message', 
      'You have a new message regarding ' || v_project_name, 
      'message_received', 
      '/workspace/projects/' || NEW.project_id || '/messages'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_on_new_message
AFTER INSERT ON messages
FOR EACH ROW EXECUTE FUNCTION notify_on_new_message();


-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read their own. Admin/Team can read all. Users can update their own.
CREATE POLICY "Profiles are viewable by self or admin/team" ON profiles
FOR SELECT USING (
  auth.uid() = id OR 
  get_user_role(auth.uid()) IN ('admin', 'team_member') OR
  (get_user_role(auth.uid()) = 'freelancer' AND EXISTS (
    SELECT 1 FROM team_assignments ta
    JOIN projects p ON ta.project_id = p.id
    WHERE ta.user_id = auth.uid() AND p.student_id = profiles.id
  ))
);

CREATE POLICY "Users can update own profile" ON profiles
FOR UPDATE USING (auth.uid() = id);

-- Leads: Students read/insert own. Admin/Team read/update all.
CREATE POLICY "Students manage own leads" ON leads
FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Admin/Team manage all leads" ON leads
FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));

-- Projects: Students read own. Freelancers read assigned. Admin/Team read all.
CREATE POLICY "Students view own projects" ON projects
FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Freelancers view assigned projects" ON projects
FOR SELECT USING (is_assigned_to_project(auth.uid(), id));

CREATE POLICY "Admin/Team manage all projects" ON projects
FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));

-- Milestones, Quotations, Payments, Deliverables, Activities
-- Same pattern: Students view if they own project. Freelancers view if assigned. Admin/Team full access.
CREATE POLICY "Students view own project related data" ON milestones FOR SELECT USING (EXISTS (SELECT 1 FROM projects WHERE id = project_id AND student_id = auth.uid()));
CREATE POLICY "Admin/Team manage milestones" ON milestones FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));
CREATE POLICY "Freelancers view assigned project milestones" ON milestones FOR SELECT USING (is_assigned_to_project(auth.uid(), project_id));
CREATE POLICY "Freelancers update assigned project milestones" ON milestones FOR UPDATE USING (is_assigned_to_project(auth.uid(), project_id));

CREATE POLICY "Students view own project quotations" ON quotations FOR SELECT USING (EXISTS (SELECT 1 FROM projects WHERE id = project_id AND student_id = auth.uid()));
CREATE POLICY "Admin/Team manage quotations" ON quotations FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));

CREATE POLICY "Students view own project payments" ON payments FOR SELECT USING (EXISTS (SELECT 1 FROM projects WHERE id = project_id AND student_id = auth.uid()));
CREATE POLICY "Admin/Team manage payments" ON payments FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));

CREATE POLICY "Students view own project deliverables" ON deliverables FOR SELECT USING (EXISTS (SELECT 1 FROM projects WHERE id = project_id AND student_id = auth.uid()));
CREATE POLICY "Admin/Team manage deliverables" ON deliverables FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));
CREATE POLICY "Freelancers view assigned project deliverables" ON deliverables FOR SELECT USING (is_assigned_to_project(auth.uid(), project_id));
CREATE POLICY "Freelancers insert assigned project deliverables" ON deliverables FOR INSERT WITH CHECK (is_assigned_to_project(auth.uid(), project_id));

-- Messages: Students, assigned freelancers, admin, team can insert/select
CREATE POLICY "Users view messages for authorized projects" ON messages
FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE id = project_id AND student_id = auth.uid()) OR
  is_assigned_to_project(auth.uid(), project_id) OR
  get_user_role(auth.uid()) IN ('admin', 'team_member')
);

CREATE POLICY "Users insert messages for authorized projects" ON messages
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM projects WHERE id = project_id AND student_id = auth.uid()) OR
  is_assigned_to_project(auth.uid(), project_id) OR
  get_user_role(auth.uid()) IN ('admin', 'team_member')
);

-- Notifications: Users manage their own
CREATE POLICY "Users manage own notifications" ON notifications
FOR ALL USING (auth.uid() = user_id);

-- Team Assignments: Admin/Team manage
CREATE POLICY "Admin/Team manage team assignments" ON team_assignments
FOR ALL USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));
CREATE POLICY "Users view their own assignments" ON team_assignments
FOR SELECT USING (auth.uid() = user_id);

-- Contact Messages: Anyone can insert, only Admin/Team can view
CREATE POLICY "Anyone can insert contact messages" ON contact_messages
FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin/Team view contact messages" ON contact_messages
FOR SELECT USING (get_user_role(auth.uid()) IN ('admin', 'team_member'));

-- ==========================================
-- SUPABASE REALTIME CONFIGURATION
-- ==========================================
-- By default, Supabase creates a publication called 'supabase_realtime'.
-- We need to add the tables we want to track to this publication.
BEGIN;
  -- Remove tables if they are already in the publication to avoid errors
  -- ALTER PUBLICATION supabase_realtime DROP TABLE messages, notifications;
  
  -- Add tables to the publication
  ALTER PUBLICATION supabase_realtime ADD TABLE messages;
  ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
COMMIT;
