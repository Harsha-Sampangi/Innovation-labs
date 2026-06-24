-- ==========================================
-- INNOVATION LABS PLATFORM - MOCK DATA
-- ==========================================

DO $$
DECLARE
  v_admin_id UUID;
  v_project_1_id UUID := gen_random_uuid();
  v_project_2_id UUID := gen_random_uuid();
BEGIN
  -- Get admin ID from auth.users (assuming user signed up as admin@gmail.com)
  SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@gmail.com' LIMIT 1;
  
  -- Only insert mock data if the admin user exists
  IF v_admin_id IS NOT NULL THEN
  
    -- Upsert profile to ensure they are admin
    INSERT INTO public.profiles (id, role, name, email, college, is_active)
    VALUES (v_admin_id, 'admin', 'Admin User', 'admin@gmail.com', 'Innovation Labs', true)
    ON CONFLICT (id) DO UPDATE SET role = 'admin', name = 'Admin User';

    -- Insert sample leads
    INSERT INTO public.leads (id, student_id, project_type, category, description, status)
    VALUES 
      (gen_random_uuid(), v_admin_id, 'major_project', 'ai_ml', 'AI powered attendance system', 'requirement_received'),
      (gen_random_uuid(), v_admin_id, 'mini_project', 'web_development', 'E-commerce portfolio website', 'approved')
    ON CONFLICT DO NOTHING;

    -- Insert sample projects
    INSERT INTO public.projects (id, student_id, project_name, description, status, progress, category, project_type, tech_stack)
    VALUES 
      (v_project_1_id, v_admin_id, 'Smart Health Predictor', 'Machine learning model to predict common diseases.', 'development', 65, 'ai_ml', 'major_project', ARRAY['Python', 'TensorFlow', 'React']),
      (v_project_2_id, v_admin_id, 'Blockchain Voting System', 'Secure voting application using Ethereum.', 'planning', 10, 'cybersecurity', 'custom_solution', ARRAY['Solidity', 'Next.js'])
    ON CONFLICT DO NOTHING;
    
    -- Insert sample contact messages
    INSERT INTO public.contact_messages (id, name, email, subject, message)
    VALUES 
      (gen_random_uuid(), 'Jane Doe', 'jane@college.edu', 'Inquiry about Hackathon Project', 'I would like to build a web3 app for my upcoming hackathon.'),
      (gen_random_uuid(), 'John Smith', 'john@college.edu', 'General Question', 'How long does a mini project usually take to develop?')
    ON CONFLICT DO NOTHING;

  END IF;
END $$;
