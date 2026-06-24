-- ==========================================
-- INNOVATION LABS PLATFORM - SETTINGS SYSTEM
-- ==========================================

-- 1. USER SETTINGS
CREATE TABLE public.user_settings (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  work_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  project_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  billing_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  availability_status TEXT NOT NULL DEFAULT 'available',
  availability_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Policies for user_settings
-- Users can view their own settings. We allow authenticated users to view all so that availability status can be shown to teammates.
CREATE POLICY "user_settings_select_policy" 
ON public.user_settings FOR SELECT 
TO authenticated 
USING (true);

-- Users can only insert/update their own settings
CREATE POLICY "user_settings_insert_policy" 
ON public.user_settings FOR INSERT 
TO authenticated 
WITH CHECK (id = auth.uid());

CREATE POLICY "user_settings_update_policy" 
ON public.user_settings FOR UPDATE 
TO authenticated 
USING (id = auth.uid());

-- Trigger to update updated_at
CREATE TRIGGER update_user_settings_updated_at
  BEFORE UPDATE ON public.user_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to auto-create user_settings on user signup (optional, but good for UX)
-- We will instead just insert a row if it doesn't exist on first load, or rely on upsert in the UI.


-- 2. PLATFORM SETTINGS (Singleton)
CREATE TABLE public.platform_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1), -- Singleton constraint
  organization_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  team_role_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  lead_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  workflow_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  billing_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  communication_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  integrations_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert initial singleton row
INSERT INTO public.platform_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Policies for platform_settings
-- Any authenticated user can read platform settings (e.g. to see org name/logo)
CREATE POLICY "platform_settings_select_policy" 
ON public.platform_settings FOR SELECT 
TO authenticated 
USING (true);

-- Only super admins can update platform settings
CREATE POLICY "platform_settings_update_policy" 
ON public.platform_settings FOR UPDATE 
TO authenticated 
USING (public.get_user_role(auth.uid())::text = 'super_admin');

-- Trigger to update updated_at
CREATE TRIGGER update_platform_settings_updated_at
  BEFORE UPDATE ON public.platform_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
