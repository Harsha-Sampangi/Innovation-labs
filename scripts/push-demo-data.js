require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables. Make sure .env.local exists.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const today = new Date();
const daysAgo = (days) => new Date(today.getTime() - (days * 24 * 60 * 60 * 1000)).toISOString();
const daysFromNow = (days) => new Date(today.getTime() + (days * 24 * 60 * 60 * 1000)).toISOString();

async function getOrCreateUser(email, password, name) {
  // First check if user exists in auth
  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) throw listError;
  
  let user = users.find(u => u.email === email);
  if (user) {
    return user.id;
  }

  // Create if not exists
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name }
  });
  if (error) throw error;
  return data.user.id;
}

async function seedData() {
  console.log('Starting dynamic data seed...');

  // 0) CREATE AUTH USERS
  console.log('Ensuring Auth Users exist...');
  const studentId = await getOrCreateUser('harsha@studenthub.in', 'password123', 'Harsha Sampangi');
  const adminId = await getOrCreateUser('akhil@innovationlabs.in', 'password123', 'Akhil Reddy');
  const freelancerId = await getOrCreateUser('saiteja@innovationlabs.in', 'password123', 'Sai Teja');

  console.log(`Student ID: ${studentId}`);
  console.log(`Admin ID: ${adminId}`);
  console.log(`Freelancer ID: ${freelancerId}`);

  // 1) PROFILES
  console.log('Upserting profiles...');
  const { error: profileError } = await supabase.from('profiles').upsert([
    {
      id: studentId,
      role: 'student',
      name: 'Harsha Sampangi',
      email: 'harsha@studenthub.in',
      phone: '+91 90000 11111',
      college: 'Malla Reddy University',
      expertise: ['AI/ML', 'Full Stack', 'Hackathons'],
      bio: 'Student client profile for Innovation Labs demo.',
      is_active: true,
      created_at: daysAgo(20),
      updated_at: daysAgo(2)
    },
    {
      id: adminId,
      role: 'admin',
      name: 'Akhil Reddy',
      email: 'akhil@innovationlabs.in',
      phone: '+91 90000 22222',
      college: 'Innovation Labs',
      expertise: ['Project Management', 'Client Communication'],
      bio: 'Admin handling delivery and operations.',
      is_active: true,
      created_at: daysAgo(30),
      updated_at: daysAgo(1)
    },
    {
      id: freelancerId,
      role: 'freelancer',
      name: 'Sai Teja',
      email: 'saiteja@innovationlabs.in',
      phone: '+91 90000 33333',
      college: 'Innovation Labs',
      expertise: ['UI/UX', 'Frontend', 'React'],
      bio: 'Freelancer assigned to client projects.',
      is_active: true,
      created_at: daysAgo(18),
      updated_at: daysAgo(1)
    }
  ], { onConflict: 'id' });
  if (profileError) console.error('Profiles Error:', profileError);

  // 2) USER SETTINGS
  console.log('Upserting user_settings...');
  const { error: usError } = await supabase.from('user_settings').upsert([
    {
      id: studentId,
      notification_preferences: { "email": true, "push": true, "project_updates": true, "payment_updates": true },
      work_preferences: { "timezone": "Asia/Kolkata", "preferred_contact": "email" },
      project_preferences: { "show_student_visible_deliverables_only": false },
      billing_preferences: { "currency": "INR", "invoice_email": "harsha@studenthub.in" },
      availability_status: 'available',
      availability_note: 'Available for project discussions',
      created_at: daysAgo(20),
      updated_at: daysAgo(2)
    },
    {
      id: adminId,
      notification_preferences: { "email": true, "push": true, "lead_alerts": true },
      work_preferences: { "timezone": "Asia/Kolkata", "preferred_contact": "slack" },
      project_preferences: { "admin_default_view": "all_assigned" },
      billing_preferences: { "currency": "INR" },
      availability_status: 'available',
      availability_note: 'Managing active projects',
      created_at: daysAgo(30),
      updated_at: daysAgo(1)
    },
    {
      id: freelancerId,
      notification_preferences: { "email": true, "push": false, "task_alerts": true },
      work_preferences: { "timezone": "Asia/Kolkata", "preferred_contact": "whatsapp" },
      project_preferences: { "freelancer_view": "assigned_only" },
      billing_preferences: { "currency": "INR" },
      availability_status: 'busy',
      availability_note: 'Working on UI deliverables this week',
      created_at: daysAgo(18),
      updated_at: daysAgo(1)
    }
  ], { onConflict: 'id' });
  if (usError) console.error('UserSettings Error:', usError);

  // 3) PLATFORM SETTINGS
  console.log('Upserting platform_settings...');
  const { error: psError } = await supabase.from('platform_settings').upsert([
    {
      id: 1,
      organization_settings: { "name": "Innovation Labs", "brand_email": "hello@innovationlabs.in", "timezone": "Asia/Kolkata" },
      team_role_settings: { "roles": ["student","admin","freelancer","super_admin"], "freelancer_limited_workspace": true },
      lead_settings: { "auto_assign_followup_days": 2, "default_source": "website" },
      workflow_settings: { "milestones_enabled": true, "tasks_enabled": true, "deliverables_enabled": true },
      billing_settings: { "currency": "INR", "gst_enabled": false, "partial_payments_enabled": true },
      communication_settings: { "email_enabled": true, "in_app_notifications": true, "project_chat_enabled": true },
      integrations_settings: { "razorpay": false, "slack": false, "google_drive": false },
      updated_by: adminId,
      created_at: daysAgo(30),
      updated_at: daysAgo(1)
    }
  ], { onConflict: 'id' });
  if (psError) console.error('PlatformSettings Error:', psError);

  // Instead of passing predefined UUIDs, we fetch/create Leads first, then use their DB-generated IDs
  
  // 4) LEADS
  console.log('Upserting leads...');
  // We'll use the email to identify leads so we don't duplicate
  let lead1Id, lead2Id;
  const { data: existingLeads } = await supabase.from('leads').select('id, email');
  
  const lead1Exists = existingLeads?.find(l => l.email === 'harsha@studenthub.in');
  if (lead1Exists) {
    lead1Id = lead1Exists.id;
  } else {
    const { data: newLead1 } = await supabase.from('leads').insert({
      project_type: 'mini_project',
      category: 'ai_ml',
      description: 'Need an AI-based mini project with dashboard, report, and deployment support.',
      status: 'approved',
      notes: 'High intent lead from website form. Converted into active student + project.',
      follow_up_date: daysFromNow(2),
      created_at: daysAgo(15),
      updated_at: daysAgo(10),
      full_name: 'Harsha Sampangi',
      email: 'harsha@studenthub.in',
      phone: '+91 90000 11111',
      college_name: 'Malla Reddy University',
      converted_to_student_id: studentId
    }).select('id').single();
    lead1Id = newLead1.id;
  }

  const lead2Exists = existingLeads?.find(l => l.email === 'rahul.verma@example.com');
  if (lead2Exists) {
    lead2Id = lead2Exists.id;
  } else {
    const { data: newLead2 } = await supabase.from('leads').insert({
      project_type: 'hackathon_project',
      category: 'web_development',
      description: 'Looking for help building a hackathon MVP with landing page and admin dashboard.',
      status: 'requirement_received',
      notes: 'Requested quotation before kickoff.',
      follow_up_date: daysFromNow(3),
      created_at: daysAgo(3),
      updated_at: daysAgo(1),
      full_name: 'Rahul Verma',
      email: 'rahul.verma@example.com',
      phone: '+91 98888 77777',
      college_name: 'CBIT Hyderabad'
    }).select('id').single();
    lead2Id = newLead2.id;
  }


  // 5) PROJECTS
  console.log('Upserting projects...');
  let prj1Id, prj2Id;
  const { data: existingPrjs } = await supabase.from('projects').select('id, project_name');
  
  const prj1Exists = existingPrjs?.find(p => p.project_name === 'MedAgent 360');
  if (prj1Exists) prj1Id = prj1Exists.id;
  else {
    const { data: newPrj1 } = await supabase.from('projects').insert({
      lead_id: lead1Id,
      student_id: studentId,
      project_name: 'MedAgent 360',
      description: 'AI-powered healthcare recovery assistant with reports, reminders, and analytics.',
      status: 'development',
      progress: 65,
      category: 'ai_ml',
      project_type: 'mini_project',
      tech_stack: ['Python','Streamlit','SQLite','Gemini API'],
      estimated_delivery: daysFromNow(12),
      created_at: daysAgo(14),
      updated_at: daysAgo(1)
    }).select('id').single();
    prj1Id = newPrj1.id;
  }

  const prj2Exists = existingPrjs?.find(p => p.project_name === 'Student Hub Website Revamp');
  if (prj2Exists) prj2Id = prj2Exists.id;
  else {
    const { data: newPrj2 } = await supabase.from('projects').insert({
      student_id: studentId,
      project_name: 'Student Hub Website Revamp',
      description: 'Community website redesign with better onboarding, event pages, and resources.',
      status: 'planning',
      progress: 15,
      category: 'web_development',
      project_type: 'major_project',
      tech_stack: ['Next.js','Tailwind CSS','Supabase'],
      estimated_delivery: daysFromNow(25),
      created_at: daysAgo(6),
      updated_at: daysAgo(1)
    }).select('id').single();
    prj2Id = newPrj2.id;
  }

  // Update lead1 with the converted project ID
  await supabase.from('leads').update({ converted_to_project_id: prj1Id }).eq('id', lead1Id);

  // Helper for cleanup before re-insert to simulate upserts on tables without a unique identifier other than the DB generated UUID
  await supabase.from('team_assignments').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('milestones').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('tasks').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('messages').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('notifications').delete().in('user_id', [studentId, adminId, freelancerId]);
  await supabase.from('deliverables').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('quotations').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('payments').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('activities').delete().in('project_id', [prj1Id, prj2Id]);
  await supabase.from('contact_messages').delete().in('email', ['rahul.verma@example.com', 'sneha.k@example.com']);

  // 6) TEAM ASSIGNMENTS
  console.log('Inserting team_assignments...');
  await supabase.from('team_assignments').insert([
    { project_id: prj1Id, user_id: adminId, role: 'project_manager', assigned_at: daysAgo(13) },
    { project_id: prj1Id, user_id: freelancerId, role: 'ui_frontend', assigned_at: daysAgo(12) },
    { project_id: prj2Id, user_id: adminId, role: 'project_manager', assigned_at: daysAgo(5) }
  ]);

  // 7) MILESTONES
  console.log('Inserting milestones...');
  await supabase.from('milestones').insert([
    { project_id: prj1Id, title: 'Requirement Finalization', description: 'Freeze features, modules, and final scope.', status: 'completed', order_index: 1, completed_at: daysAgo(10), created_at: daysAgo(14) },
    { project_id: prj1Id, title: 'Core App Development', description: 'Build report parser, dashboard, and patient summary flow.', status: 'in_progress', order_index: 2, created_at: daysAgo(12) },
    { project_id: prj2Id, title: 'UI Planning', description: 'Define page structure, sections, and initial wireframes.', status: 'pending', order_index: 1, created_at: daysAgo(6) }
  ]);

  // 8) TASKS
  console.log('Inserting tasks...');
  const { data: newTasks } = await supabase.from('tasks').insert([
    { project_id: prj1Id, title: 'Create lab report parser UI', description: 'Build upload screen and result preview components.', status: 'in_progress', assignee_id: freelancerId, created_at: daysAgo(8), updated_at: daysAgo(1) },
    { project_id: prj1Id, title: 'Prepare project milestone plan', description: 'Break project into development and review milestones.', status: 'completed', assignee_id: adminId, created_at: daysAgo(12), updated_at: daysAgo(9) },
    { project_id: prj2Id, title: 'Draft Student Hub homepage sections', description: 'Hero, about, events, opportunities, testimonials, and footer.', status: 'pending', assignee_id: adminId, created_at: daysAgo(4), updated_at: daysAgo(1) }
  ]).select();

  // 9) MESSAGES
  console.log('Inserting messages...');
  await supabase.from('messages').insert([
    { project_id: prj1Id, sender_id: studentId, message: 'Please share the current progress for the dashboard and report modules.', attachments: [], is_read: true, created_at: daysAgo(2) },
    { project_id: prj1Id, sender_id: adminId, message: 'Dashboard is 70% done. We are finalizing the report summary and reminders flow.', attachments: [], is_read: true, created_at: daysAgo(1.9) },
    { project_id: prj2Id, sender_id: adminId, message: 'We will share the first website wireframe by tomorrow evening.', attachments: ["wireframe-link-placeholder"], is_read: false, created_at: daysAgo(0.3) }
  ]);

  // 10) NOTIFICATIONS
  console.log('Inserting notifications...');
  await supabase.from('notifications').insert([
    { user_id: studentId, title: 'New message on MedAgent 360', message: 'Akhil replied in the project chat.', type: 'general', is_read: false, link: `/workspace/projects/${prj1Id}/messages`, created_at: daysAgo(2) },
    { user_id: freelancerId, title: 'Task assigned', message: 'You have been assigned "Create lab report parser UI".', type: 'general', is_read: false, link: `/admin/projects/${prj1Id}`, created_at: daysAgo(8) },
    { user_id: studentId, title: 'Quotation ready', message: 'A quotation has been prepared for your project.', type: 'general', is_read: true, link: `/workspace/projects/${prj1Id}`, created_at: daysAgo(11) }
  ]);

  // 11) DELIVERABLES
  console.log('Inserting deliverables...');
  await supabase.from('deliverables').insert([
    { project_id: prj1Id, title: 'MedAgent_360_SRS_v1.pdf', description: 'Initial software requirements and architecture document.', file_url: 'https://example.com/files/medagent-360-srs-v1.pdf', file_type: 'application/pdf', file_size: 2543000, version: 'v1', uploaded_by: adminId, visibility: 'student', created_at: daysAgo(9) },
    { project_id: prj1Id, title: 'Internal_UI_Review_Notes.docx', description: 'Internal design review notes for admin/freelancer team.', file_url: 'https://example.com/files/internal-ui-review-notes.docx', file_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', file_size: 842000, version: 'v1', uploaded_by: freelancerId, visibility: 'internal', created_at: daysAgo(3) }
  ]);

  // 12) QUOTATIONS
  console.log('Inserting quotations...');
  const { data: newQuotations } = await supabase.from('quotations').insert([
    { project_id: prj1Id, amount: 18000, breakdown: { "items": [{ "label": "AI module development", "amount": 9000 }, { "label": "Dashboard + UI", "amount": 5000 }, { "label": "Report + documentation", "amount": 4000 }] }, status: 'approved', notes: '50% advance + 50% on final delivery.', valid_until: daysFromNow(10), created_at: daysAgo(11), updated_at: daysAgo(9) },
    { project_id: prj2Id, amount: 12000, breakdown: { "items": [{ "label": "Website redesign", "amount": 8000 }, { "label": "Deployment + revisions", "amount": 4000 }] }, status: 'draft', notes: 'Draft quotation for Student Hub website revamp.', valid_until: daysFromNow(15), created_at: daysAgo(2), updated_at: daysAgo(1) }
  ]).select();

  const q1Id = newQuotations[0].id;

  // 13) PAYMENTS
  console.log('Inserting payments...');
  const { data: newPayments } = await supabase.from('payments').insert([
    { project_id: prj1Id, quotation_id: q1Id, amount: 9000, payment_type: 'advance', status: 'paid', notes: 'Advance payment received via UPI.', receipt_url: 'https://example.com/receipts/medagent-advance.pdf', paid_at: daysAgo(10), created_at: daysAgo(10) },
    { project_id: prj1Id, quotation_id: q1Id, amount: 9000, payment_type: 'final', status: 'pending', notes: 'Final payment pending after delivery.', created_at: daysAgo(1) }
  ]).select();

  const p1Id = newPayments[0].id;

  // 14) CONTACT MESSAGES
  console.log('Inserting contact_messages...');
  await supabase.from('contact_messages').insert([
    { name: 'Rahul Verma', email: 'rahul.verma@example.com', subject: 'Need hackathon MVP support', message: 'I want a full-stack MVP for a hackathon idea and would like to discuss pricing.', is_read: false, created_at: daysAgo(4) },
    { name: 'Sneha Kulkarni', email: 'sneha.k@example.com', subject: 'Mini project help', message: 'Need help with AI mini project including report and presentation.', is_read: true, created_at: daysAgo(9) }
  ]);

  // 15) ACTIVITIES
  console.log('Inserting activities...');
  await supabase.from('activities').insert([
    { project_id: prj1Id, user_id: adminId, activity: 'project_created', metadata: { "source": "lead_conversion", "project_name": "MedAgent 360" }, created_at: daysAgo(14) },
    { project_id: prj1Id, user_id: adminId, activity: 'quotation_created', metadata: { "quotation_id": q1Id, "amount": 18000 }, created_at: daysAgo(11) },
    { project_id: prj1Id, user_id: studentId, activity: 'payment_recorded', metadata: { "payment_id": p1Id, "amount": 9000 }, created_at: daysAgo(10) },
    { project_id: prj2Id, user_id: adminId, activity: 'task_created', metadata: { "task_id": newTasks?.[2]?.id, "title": "Draft Student Hub homepage sections" }, created_at: daysAgo(4) }
  ]);

  console.log('Dynamic Seed Data Complete!');
}

seedData().catch(console.error);
