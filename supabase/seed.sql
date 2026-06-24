-- Innovation Labs Seed Data
-- ================================

-- NOTE: This seed data is for demo/development purposes.
-- In production, the admin user should be created via Supabase Auth.
-- The trigger on auth.users will auto-create the profile.

-- We insert sample profiles directly since we can't create auth.users via SQL seed.
-- In practice, you'd sign up via the UI or Supabase dashboard.

-- Sample projects for showcase (these match the featured projects on the landing page)
-- These will be inserted once an admin creates them through the dashboard.

-- For development, you can manually create users in Supabase Auth dashboard,
-- then update their profiles with the following template:

/*
-- After creating users in Supabase Auth, update their profiles:

-- Make a user admin:
UPDATE profiles SET role = 'admin', name = 'Admin User' WHERE email = 'admin@innovationlabs.in';

-- Make team members:
UPDATE profiles SET role = 'team_member', name = 'Rahul Sharma', expertise = ARRAY['ai_ml', 'web_development']
WHERE email = 'rahul@innovationlabs.in';

UPDATE profiles SET role = 'team_member', name = 'Priya Patel', expertise = ARRAY['mobile_development', 'web_development']
WHERE email = 'priya@innovationlabs.in';

-- Make freelancer:
UPDATE profiles SET role = 'freelancer', name = 'Amit Kumar', expertise = ARRAY['iot', 'cybersecurity']
WHERE email = 'amit@freelancer.com';
*/

-- Sample contact messages for testing
INSERT INTO contact_messages (name, email, subject, message) VALUES
('Test Student', 'test@college.edu', 'Project Inquiry', 'I am interested in getting an AI-based project developed for my final year.'),
('Another Student', 'another@college.edu', 'Pricing Question', 'What is the typical cost for a web development project with 5-6 modules?');
