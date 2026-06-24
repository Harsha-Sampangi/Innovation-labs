-- =========================================================
-- INNOVATION LABS - FULL DEMO SEED SCRIPT (FIXED FOR SCHEMA)
-- =========================================================
-- Instructions: 
-- Because this script specifies exact UUIDs, you MUST run this 
-- directly in the Supabase Dashboard SQL Editor. It will create 
-- the Auth users automatically so the foreign keys do not fail.
-- =========================================================

begin;

-- =========================================================
-- 0) AUTH USERS (Required for profiles foreign key constraint)
-- Password for all is: password123
-- =========================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, 
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) VALUES
('00000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'harsha@studenthub.in', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Harsha Sampangi"}', now(), now()),
('00000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'akhil@innovationlabs.in', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Akhil Reddy"}', now(), now()),
('00000000-0000-0000-0000-000000000000', '30000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'saiteja@innovationlabs.in', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Sai Teja"}', now(), now())
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

INSERT INTO auth.identities (id, user_id, identity_data, provider, created_at, updated_at) VALUES
('10000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', format('{"sub":"%s","email":"%s"}', '10000000-0000-0000-0000-000000000001', 'harsha@studenthub.in')::jsonb, 'email', now(), now()),
('20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', format('{"sub":"%s","email":"%s"}', '20000000-0000-0000-0000-000000000001', 'akhil@innovationlabs.in')::jsonb, 'email', now(), now()),
('30000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', format('{"sub":"%s","email":"%s"}', '30000000-0000-0000-0000-000000000001', 'saiteja@innovationlabs.in')::jsonb, 'email', now(), now())
ON CONFLICT DO NOTHING;

-- =========================================================
-- 1) PROFILES
-- =========================================================
insert into profiles (
  id,
  role,
  name,
  email,
  phone,
  college,
  avatar_url,
  expertise,
  bio,
  is_active,
  created_at,
  updated_at
)
values
(
  '10000000-0000-0000-0000-000000000001',
  'student',
  'Harsha Sampangi',
  'harsha@studenthub.in',
  '+91 90000 11111',
  'Malla Reddy University',
  null,
  array['AI/ML','Full Stack','Hackathons'],
  'Student client profile for Innovation Labs demo.',
  true,
  now() - interval '20 days',
  now() - interval '2 days'
),
(
  '20000000-0000-0000-0000-000000000001',
  'admin',
  'Akhil Reddy',
  'akhil@innovationlabs.in',
  '+91 90000 22222',
  'Innovation Labs',
  null,
  array['Project Management','Client Communication'],
  'Admin handling delivery and operations.',
  true,
  now() - interval '30 days',
  now() - interval '1 day'
),
(
  '30000000-0000-0000-0000-000000000001',
  'freelancer',
  'Sai Teja',
  'saiteja@innovationlabs.in',
  '+91 90000 33333',
  'Innovation Labs',
  null,
  array['UI/UX','Frontend','React'],
  'Freelancer assigned to client projects.',
  true,
  now() - interval '18 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  role = excluded.role,
  name = excluded.name,
  email = excluded.email,
  phone = excluded.phone,
  college = excluded.college,
  avatar_url = excluded.avatar_url,
  expertise = excluded.expertise,
  bio = excluded.bio,
  is_active = excluded.is_active,
  updated_at = excluded.updated_at;

-- =========================================================
-- 2) USER SETTINGS
-- =========================================================
insert into user_settings (
  id,
  notification_preferences,
  work_preferences,
  project_preferences,
  billing_preferences,
  availability_status,
  availability_note,
  created_at,
  updated_at
)
values
(
  '10000000-0000-0000-0000-000000000001',
  '{"email": true, "push": true, "project_updates": true, "payment_updates": true}'::jsonb,
  '{"timezone": "Asia/Kolkata", "preferred_contact": "email"}'::jsonb,
  '{"show_student_visible_deliverables_only": false}'::jsonb,
  '{"currency": "INR", "invoice_email": "harsha@studenthub.in"}'::jsonb,
  'available',
  'Available for project discussions',
  now() - interval '20 days',
  now() - interval '2 days'
),
(
  '20000000-0000-0000-0000-000000000001',
  '{"email": true, "push": true, "lead_alerts": true}'::jsonb,
  '{"timezone": "Asia/Kolkata", "preferred_contact": "slack"}'::jsonb,
  '{"admin_default_view": "all_assigned"}'::jsonb,
  '{"currency": "INR"}'::jsonb,
  'available',
  'Managing active projects',
  now() - interval '30 days',
  now() - interval '1 day'
),
(
  '30000000-0000-0000-0000-000000000001',
  '{"email": true, "push": false, "task_alerts": true}'::jsonb,
  '{"timezone": "Asia/Kolkata", "preferred_contact": "whatsapp"}'::jsonb,
  '{"freelancer_view": "assigned_only"}'::jsonb,
  '{"currency": "INR"}'::jsonb,
  'busy',
  'Working on UI deliverables this week',
  now() - interval '18 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  notification_preferences = excluded.notification_preferences,
  work_preferences = excluded.work_preferences,
  project_preferences = excluded.project_preferences,
  billing_preferences = excluded.billing_preferences,
  availability_status = excluded.availability_status,
  availability_note = excluded.availability_note,
  updated_at = excluded.updated_at;

-- =========================================================
-- 3) PLATFORM SETTINGS
-- =========================================================
insert into platform_settings (
  id,
  organization_settings,
  team_role_settings,
  lead_settings,
  workflow_settings,
  billing_settings,
  communication_settings,
  integrations_settings,
  updated_by,
  created_at,
  updated_at
)
values
(
  1,
  '{
    "name": "Innovation Labs",
    "brand_email": "hello@innovationlabs.in",
    "timezone": "Asia/Kolkata"
  }'::jsonb,
  '{
    "roles": ["student","admin","freelancer","super_admin"],
    "freelancer_limited_workspace": true
  }'::jsonb,
  '{
    "auto_assign_followup_days": 2,
    "default_source": "website"
  }'::jsonb,
  '{
    "milestones_enabled": true,
    "tasks_enabled": true,
    "deliverables_enabled": true
  }'::jsonb,
  '{
    "currency": "INR",
    "gst_enabled": false,
    "partial_payments_enabled": true
  }'::jsonb,
  '{
    "email_enabled": true,
    "in_app_notifications": true,
    "project_chat_enabled": true
  }'::jsonb,
  '{
    "razorpay": false,
    "slack": false,
    "google_drive": false
  }'::jsonb,
  '20000000-0000-0000-0000-000000000001',
  now() - interval '30 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  organization_settings = excluded.organization_settings,
  team_role_settings = excluded.team_role_settings,
  lead_settings = excluded.lead_settings,
  workflow_settings = excluded.workflow_settings,
  billing_settings = excluded.billing_settings,
  communication_settings = excluded.communication_settings,
  integrations_settings = excluded.integrations_settings,
  updated_by = excluded.updated_by,
  updated_at = excluded.updated_at;

-- =========================================================
-- 4) LEADS
-- Replace enum labels if your exact enum values differ.
-- =========================================================
insert into leads (
  id,
  project_type,
  category,
  custom_category,
  description,
  status,
  notes,
  follow_up_date,
  created_at,
  updated_at,
  full_name,
  email,
  phone,
  college_name,
  converted_to_student_id,
  converted_to_project_id
)
values
(
  '40000000-0000-0000-0000-000000000001',
  'mini_project',
  'ai_ml',
  null,
  'Need an AI-based mini project with dashboard, report, and deployment support.',
  'approved',
  'High intent lead from website form. Converted into active student + project.',
  now() + interval '2 days',
  now() - interval '15 days',
  now() - interval '10 days',
  'Harsha Sampangi',
  'harsha@studenthub.in',
  '+91 90000 11111',
  'Malla Reddy University',
  '10000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001'
),
(
  '40000000-0000-0000-0000-000000000002',
  'hackathon_project',
  'web_development',
  null,
  'Looking for help building a hackathon MVP with landing page and admin dashboard.',
  'requirement_received',
  'Requested quotation before kickoff.',
  now() + interval '3 days',
  now() - interval '3 days',
  now() - interval '1 day',
  'Rahul Verma',
  'rahul.verma@example.com',
  '+91 98888 77777',
  'CBIT Hyderabad',
  null,
  null
)
on conflict (id) do update set
  project_type = excluded.project_type,
  category = excluded.category,
  custom_category = excluded.custom_category,
  description = excluded.description,
  status = excluded.status,
  notes = excluded.notes,
  follow_up_date = excluded.follow_up_date,
  updated_at = excluded.updated_at,
  full_name = excluded.full_name,
  email = excluded.email,
  phone = excluded.phone,
  college_name = excluded.college_name,
  converted_to_student_id = excluded.converted_to_student_id,
  converted_to_project_id = excluded.converted_to_project_id;

-- =========================================================
-- 5) PROJECTS
-- =========================================================
insert into projects (
  id,
  lead_id,
  student_id,
  project_name,
  description,
  status,
  progress,
  category,
  project_type,
  tech_stack,
  estimated_delivery,
  actual_delivery,
  created_at,
  updated_at
)
values
(
  '50000000-0000-0000-0000-000000000001',
  '40000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'MedAgent 360',
  'AI-powered healthcare recovery assistant with reports, reminders, and analytics.',
  'development',
  65,
  'ai_ml',
  'mini_project',
  array['Python','Streamlit','SQLite','Gemini API'],
  now() + interval '12 days',
  null,
  now() - interval '14 days',
  now() - interval '1 day'
),
(
  '50000000-0000-0000-0000-000000000002',
  null,
  '10000000-0000-0000-0000-000000000001',
  'Student Hub Website Revamp',
  'Community website redesign with better onboarding, event pages, and resources.',
  'planning',
  15,
  'web_development',
  'major_project',
  array['Next.js','Tailwind CSS','Supabase'],
  now() + interval '25 days',
  null,
  now() - interval '6 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  lead_id = excluded.lead_id,
  student_id = excluded.student_id,
  project_name = excluded.project_name,
  description = excluded.description,
  status = excluded.status,
  progress = excluded.progress,
  category = excluded.category,
  project_type = excluded.project_type,
  tech_stack = excluded.tech_stack,
  estimated_delivery = excluded.estimated_delivery,
  actual_delivery = excluded.actual_delivery,
  updated_at = excluded.updated_at;

-- =========================================================
-- 6) TEAM ASSIGNMENTS
-- =========================================================
insert into team_assignments (
  id,
  project_id,
  user_id,
  role,
  assigned_at
)
values
(
  '60000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'project_manager',
  now() - interval '13 days'
),
(
  '60000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000001',
  'ui_frontend',
  now() - interval '12 days'
),
(
  '60000000-0000-0000-0000-000000000003',
  '50000000-0000-0000-0000-000000000002',
  '20000000-0000-0000-0000-000000000001',
  'project_manager',
  now() - interval '5 days'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  user_id = excluded.user_id,
  role = excluded.role,
  assigned_at = excluded.assigned_at;

-- =========================================================
-- 7) MILESTONES
-- NOTE: Schema uses order_index, not sort_order
-- =========================================================
insert into milestones (
  id,
  project_id,
  title,
  description,
  status,
  order_index,
  completed_at,
  created_at
)
values
(
  '70000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  'Requirement Finalization',
  'Freeze features, modules, and final scope.',
  'completed',
  1,
  now() - interval '10 days',
  now() - interval '14 days'
),
(
  '70000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  'Core App Development',
  'Build report parser, dashboard, and patient summary flow.',
  'in_progress',
  2,
  null,
  now() - interval '12 days'
),
(
  '70000000-0000-0000-0000-000000000003',
  '50000000-0000-0000-0000-000000000002',
  'UI Planning',
  'Define page structure, sections, and initial wireframes.',
  'pending',
  1,
  null,
  now() - interval '6 days'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  title = excluded.title,
  description = excluded.description,
  status = excluded.status,
  order_index = excluded.order_index,
  completed_at = excluded.completed_at,
  created_at = excluded.created_at;

-- =========================================================
-- 8) TASKS
-- NOTE: Enum values for tasks are typically pending, in_progress, completed
-- =========================================================
insert into tasks (
  id,
  project_id,
  title,
  description,
  status,
  assignee_id,
  created_at,
  updated_at
)
values
(
  '80000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  'Create lab report parser UI',
  'Build upload screen and result preview components.',
  'in_progress',
  '30000000-0000-0000-0000-000000000001',
  now() - interval '8 days',
  now() - interval '1 day'
),
(
  '80000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  'Prepare project milestone plan',
  'Break project into development and review milestones.',
  'completed',
  '20000000-0000-0000-0000-000000000001',
  now() - interval '12 days',
  now() - interval '9 days'
),
(
  '80000000-0000-0000-0000-000000000003',
  '50000000-0000-0000-0000-000000000002',
  'Draft Student Hub homepage sections',
  'Hero, about, events, opportunities, testimonials, and footer.',
  'pending',
  '20000000-0000-0000-0000-000000000001',
  now() - interval '4 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  title = excluded.title,
  description = excluded.description,
  status = excluded.status,
  assignee_id = excluded.assignee_id,
  updated_at = excluded.updated_at;

-- =========================================================
-- 9) MESSAGES
-- =========================================================
insert into messages (
  id,
  project_id,
  sender_id,
  message,
  attachments,
  is_read,
  created_at
)
values
(
  '90000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'Please share the current progress for the dashboard and report modules.',
  '[]'::jsonb,
  true,
  now() - interval '2 days'
),
(
  '90000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'Dashboard is 70% done. We are finalizing the report summary and reminders flow.',
  '[]'::jsonb,
  true,
  now() - interval '2 days' + interval '30 minutes'
),
(
  '90000000-0000-0000-0000-000000000003',
  '50000000-0000-0000-0000-000000000002',
  '20000000-0000-0000-0000-000000000001',
  'We will share the first website wireframe by tomorrow evening.',
  '["wireframe-link-placeholder"]'::jsonb,
  false,
  now() - interval '8 hours'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  sender_id = excluded.sender_id,
  message = excluded.message,
  attachments = excluded.attachments,
  is_read = excluded.is_read,
  created_at = excluded.created_at;

-- =========================================================
-- 10) NOTIFICATIONS
-- =========================================================
insert into notifications (
  id,
  user_id,
  title,
  message,
  type,
  is_read,
  link,
  created_at
)
values
(
  'a0000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'New message on MedAgent 360',
  'Akhil replied in the project chat.',
  'general',
  false,
  '/workspace/projects/50000000-0000-0000-0000-000000000001/messages',
  now() - interval '2 days'
),
(
  'a0000000-0000-0000-0000-000000000002',
  '30000000-0000-0000-0000-000000000001',
  'Task assigned',
  'You have been assigned "Create lab report parser UI".',
  'general',
  false,
  '/admin/projects/50000000-0000-0000-0000-000000000001',
  now() - interval '8 days'
),
(
  'a0000000-0000-0000-0000-000000000003',
  '10000000-0000-0000-0000-000000000001',
  'Quotation ready',
  'A quotation has been prepared for your project.',
  'general',
  true,
  '/workspace/projects/50000000-0000-0000-0000-000000000001',
  now() - interval '11 days'
)
on conflict (id) do update set
  user_id = excluded.user_id,
  title = excluded.title,
  message = excluded.message,
  type = excluded.type,
  is_read = excluded.is_read,
  link = excluded.link,
  created_at = excluded.created_at;

-- =========================================================
-- 11) DELIVERABLES
-- NOTE: schema uses 'student' and 'internal' for visibility
-- =========================================================
insert into deliverables (
  id,
  project_id,
  title,
  description,
  file_url,
  file_type,
  file_size,
  version,
  uploaded_by,
  created_at,
  visibility
)
values
(
  'b0000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  'MedAgent_360_SRS_v1.pdf',
  'Initial software requirements and architecture document.',
  'https://example.com/files/medagent-360-srs-v1.pdf',
  'application/pdf',
  2543000,
  'v1',
  '20000000-0000-0000-0000-000000000001',
  now() - interval '9 days',
  'student'
),
(
  'b0000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  'Internal_UI_Review_Notes.docx',
  'Internal design review notes for admin/freelancer team.',
  'https://example.com/files/internal-ui-review-notes.docx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  842000,
  'v1',
  '30000000-0000-0000-0000-000000000001',
  now() - interval '3 days',
  'internal'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  title = excluded.title,
  description = excluded.description,
  file_url = excluded.file_url,
  file_type = excluded.file_type,
  file_size = excluded.file_size,
  version = excluded.version,
  uploaded_by = excluded.uploaded_by,
  created_at = excluded.created_at,
  visibility = excluded.visibility;

-- =========================================================
-- 12) QUOTATIONS
-- =========================================================
insert into quotations (
  id,
  project_id,
  amount,
  breakdown,
  status,
  notes,
  valid_until,
  created_at,
  updated_at
)
values
(
  'c0000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  18000,
  '{
    "items": [
      { "label": "AI module development", "amount": 9000 },
      { "label": "Dashboard + UI", "amount": 5000 },
      { "label": "Report + documentation", "amount": 4000 }
    ]
  }'::jsonb,
  'approved',
  '50% advance + 50% on final delivery.',
  now() + interval '10 days',
  now() - interval '11 days',
  now() - interval '9 days'
),
(
  'c0000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000002',
  12000,
  '{
    "items": [
      { "label": "Website redesign", "amount": 8000 },
      { "label": "Deployment + revisions", "amount": 4000 }
    ]
  }'::jsonb,
  'draft',
  'Draft quotation for Student Hub website revamp.',
  now() + interval '15 days',
  now() - interval '2 days',
  now() - interval '1 day'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  amount = excluded.amount,
  breakdown = excluded.breakdown,
  status = excluded.status,
  notes = excluded.notes,
  valid_until = excluded.valid_until,
  updated_at = excluded.updated_at;

-- =========================================================
-- 13) PAYMENTS
-- =========================================================
insert into payments (
  id,
  project_id,
  quotation_id,
  amount,
  payment_type,
  status,
  notes,
  receipt_url,
  paid_at,
  created_at
)
values
(
  'd0000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000001',
  9000,
  'advance',
  'paid',
  'Advance payment received via UPI.',
  'https://example.com/receipts/medagent-advance.pdf',
  now() - interval '10 days',
  now() - interval '10 days'
),
(
  'd0000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000001',
  9000,
  'final',
  'pending',
  'Final payment pending after delivery.',
  null,
  null,
  now() - interval '1 day'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  quotation_id = excluded.quotation_id,
  amount = excluded.amount,
  payment_type = excluded.payment_type,
  status = excluded.status,
  notes = excluded.notes,
  receipt_url = excluded.receipt_url,
  paid_at = excluded.paid_at,
  created_at = excluded.created_at;

-- =========================================================
-- 14) CONTACT MESSAGES
-- =========================================================
insert into contact_messages (
  id,
  name,
  email,
  subject,
  message,
  is_read,
  created_at
)
values
(
  'e0000000-0000-0000-0000-000000000001',
  'Rahul Verma',
  'rahul.verma@example.com',
  'Need hackathon MVP support',
  'I want a full-stack MVP for a hackathon idea and would like to discuss pricing.',
  false,
  now() - interval '4 days'
),
(
  'e0000000-0000-0000-0000-000000000002',
  'Sneha Kulkarni',
  'sneha.k@example.com',
  'Mini project help',
  'Need help with AI mini project including report and presentation.',
  true,
  now() - interval '9 days'
)
on conflict (id) do update set
  name = excluded.name,
  email = excluded.email,
  subject = excluded.subject,
  message = excluded.message,
  is_read = excluded.is_read,
  created_at = excluded.created_at;

-- =========================================================
-- 15) ACTIVITIES
-- =========================================================
insert into activities (
  id,
  project_id,
  user_id,
  activity,
  metadata,
  created_at
)
values
(
  'f0000000-0000-0000-0000-000000000001',
  '50000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'project_created',
  '{"source":"lead_conversion","project_name":"MedAgent 360"}'::jsonb,
  now() - interval '14 days'
),
(
  'f0000000-0000-0000-0000-000000000002',
  '50000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'quotation_created',
  '{"quotation_id":"c0000000-0000-0000-0000-000000000001","amount":18000}'::jsonb,
  now() - interval '11 days'
),
(
  'f0000000-0000-0000-0000-000000000003',
  '50000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'payment_recorded',
  '{"payment_id":"d0000000-0000-0000-0000-000000000001","amount":9000}'::jsonb,
  now() - interval '10 days'
),
(
  'f0000000-0000-0000-0000-000000000004',
  '50000000-0000-0000-0000-000000000002',
  '20000000-0000-0000-0000-000000000001',
  'task_created',
  '{"task_id":"80000000-0000-0000-0000-000000000003","title":"Draft Student Hub homepage sections"}'::jsonb,
  now() - interval '4 days'
)
on conflict (id) do update set
  project_id = excluded.project_id,
  user_id = excluded.user_id,
  activity = excluded.activity,
  metadata = excluded.metadata,
  created_at = excluded.created_at;

commit;
