const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'supabase', 'seed_csvs');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Helper to escape CSV values
function escapeCsv(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') {
    // For arrays or objects, convert to JSON and escape quotes
    if (Array.isArray(val) && val.length > 0 && typeof val[0] !== 'object') {
      // Postgres arrays in CSV need to be in {} format: {a,b,c} or we can use JSON arrays if the column is JSONB.
      // Wait, Supabase CSV import for text[] expects {"item1","item2"} format.
      // But the easiest is just let Supabase parse JSON array if it's text[], or standard postgres array format.
      // Let's use postgres array format: {item1,item2}
      const escapedItems = val.map(v => `"${String(v).replace(/"/g, '""')}"`);
      val = `{${escapedItems.join(',')}}`;
    } else {
      val = JSON.stringify(val);
    }
  }
  
  const str = String(val);
  // If string contains comma, newline, or double-quote, it must be wrapped in quotes
  if (str.includes(',') || str.includes('\\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function writeCsv(filename, data) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => escapeCsv(row[h])).join(','));
  const csvContent = [headers.join(','), ...rows].join('\\n');
  fs.writeFileSync(path.join(outDir, filename), csvContent);
  console.log(`Created ${filename}`);
}

const today = new Date();
const daysAgo = (days) => new Date(today.getTime() - (days * 24 * 60 * 60 * 1000)).toISOString();
const daysFromNow = (days) => new Date(today.getTime() + (days * 24 * 60 * 60 * 1000)).toISOString();

// DATA

const profiles = [
  { id: '10000000-0000-0000-0000-000000000001', role: 'student', name: 'Harsha Sampangi', email: 'harsha@studenthub.in', phone: '+91 90000 11111', college: 'Malla Reddy University', expertise: ['AI/ML', 'Full Stack', 'Hackathons'], bio: 'Student client profile for Innovation Labs demo.', is_active: true, created_at: daysAgo(20), updated_at: daysAgo(2) },
  { id: '20000000-0000-0000-0000-000000000001', role: 'admin', name: 'Akhil Reddy', email: 'akhil@innovationlabs.in', phone: '+91 90000 22222', college: 'Innovation Labs', expertise: ['Project Management', 'Client Communication'], bio: 'Admin handling delivery and operations.', is_active: true, created_at: daysAgo(30), updated_at: daysAgo(1) },
  { id: '30000000-0000-0000-0000-000000000001', role: 'freelancer', name: 'Sai Teja', email: 'saiteja@innovationlabs.in', phone: '+91 90000 33333', college: 'Innovation Labs', expertise: ['UI/UX', 'Frontend', 'React'], bio: 'Freelancer assigned to client projects.', is_active: true, created_at: daysAgo(18), updated_at: daysAgo(1) }
];

const user_settings = [
  { id: '10000000-0000-0000-0000-000000000001', notification_preferences: {"email":true,"push":true,"project_updates":true,"payment_updates":true}, work_preferences: {"timezone":"Asia/Kolkata","preferred_contact":"email"}, project_preferences: {"show_student_visible_deliverables_only":false}, billing_preferences: {"currency":"INR","invoice_email":"harsha@studenthub.in"}, availability_status: 'available', availability_note: 'Available for project discussions', created_at: daysAgo(20), updated_at: daysAgo(2) },
  { id: '20000000-0000-0000-0000-000000000001', notification_preferences: {"email":true,"push":true,"lead_alerts":true}, work_preferences: {"timezone":"Asia/Kolkata","preferred_contact":"slack"}, project_preferences: {"admin_default_view":"all_assigned"}, billing_preferences: {"currency":"INR"}, availability_status: 'available', availability_note: 'Managing active projects', created_at: daysAgo(30), updated_at: daysAgo(1) },
  { id: '30000000-0000-0000-0000-000000000001', notification_preferences: {"email":true,"push":false,"task_alerts":true}, work_preferences: {"timezone":"Asia/Kolkata","preferred_contact":"whatsapp"}, project_preferences: {"freelancer_view":"assigned_only"}, billing_preferences: {"currency":"INR"}, availability_status: 'busy', availability_note: 'Working on UI deliverables this week', created_at: daysAgo(18), updated_at: daysAgo(1) }
];

const platform_settings = [
  { id: 1, organization_settings: {"name":"Innovation Labs","brand_email":"hello@innovationlabs.in","timezone":"Asia/Kolkata"}, team_role_settings: {"roles":["student","admin","freelancer","super_admin"],"freelancer_limited_workspace":true}, lead_settings: {"auto_assign_followup_days":2,"default_source":"website"}, workflow_settings: {"milestones_enabled":true,"tasks_enabled":true,"deliverables_enabled":true}, billing_settings: {"currency":"INR","gst_enabled":false,"partial_payments_enabled":true}, communication_settings: {"email_enabled":true,"in_app_notifications":true,"project_chat_enabled":true}, integrations_settings: {"razorpay":false,"slack":false,"google_drive":false}, updated_by: '20000000-0000-0000-0000-000000000001', created_at: daysAgo(30), updated_at: daysAgo(1) }
];

const leads = [
  { id: '40000000-0000-0000-0000-000000000001', project_type: 'mini_project', category: 'ai_ml', description: 'Need an AI-based mini project with dashboard, report, and deployment support.', status: 'approved', notes: 'High intent lead from website form. Converted into active student + project.', follow_up_date: daysFromNow(2), created_at: daysAgo(15), updated_at: daysAgo(10), full_name: 'Harsha Sampangi', email: 'harsha@studenthub.in', phone: '+91 90000 11111', college_name: 'Malla Reddy University', converted_to_student_id: '10000000-0000-0000-0000-000000000001', converted_to_project_id: '50000000-0000-0000-0000-000000000001' },
  { id: '40000000-0000-0000-0000-000000000002', project_type: 'hackathon_project', category: 'web_development', description: 'Looking for help building a hackathon MVP with landing page and admin dashboard.', status: 'requirement_received', notes: 'Requested quotation before kickoff.', follow_up_date: daysFromNow(3), created_at: daysAgo(3), updated_at: daysAgo(1), full_name: 'Rahul Verma', email: 'rahul.verma@example.com', phone: '+91 98888 77777', college_name: 'CBIT Hyderabad', converted_to_student_id: null, converted_to_project_id: null }
];

const projects = [
  { id: '50000000-0000-0000-0000-000000000001', lead_id: '40000000-0000-0000-0000-000000000001', student_id: '10000000-0000-0000-0000-000000000001', project_name: 'MedAgent 360', description: 'AI-powered healthcare recovery assistant with reports, reminders, and analytics.', status: 'development', progress: 65, category: 'ai_ml', project_type: 'mini_project', tech_stack: ['Python','Streamlit','SQLite','Gemini API'], estimated_delivery: daysFromNow(12), created_at: daysAgo(14), updated_at: daysAgo(1) },
  { id: '50000000-0000-0000-0000-000000000002', lead_id: null, student_id: '10000000-0000-0000-0000-000000000001', project_name: 'Student Hub Website Revamp', description: 'Community website redesign with better onboarding, event pages, and resources.', status: 'planning', progress: 15, category: 'web_development', project_type: 'major_project', tech_stack: ['Next.js','Tailwind CSS','Supabase'], estimated_delivery: daysFromNow(25), created_at: daysAgo(6), updated_at: daysAgo(1) }
];

const team_assignments = [
  { id: '60000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', user_id: '20000000-0000-0000-0000-000000000001', role: 'project_manager', assigned_at: daysAgo(13) },
  { id: '60000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', user_id: '30000000-0000-0000-0000-000000000001', role: 'ui_frontend', assigned_at: daysAgo(12) },
  { id: '60000000-0000-0000-0000-000000000003', project_id: '50000000-0000-0000-0000-000000000002', user_id: '20000000-0000-0000-0000-000000000001', role: 'project_manager', assigned_at: daysAgo(5) }
];

const milestones = [
  { id: '70000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', title: 'Requirement Finalization', description: 'Freeze features, modules, and final scope.', status: 'completed', order_index: 1, completed_at: daysAgo(10), created_at: daysAgo(14) },
  { id: '70000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', title: 'Core App Development', description: 'Build report parser, dashboard, and patient summary flow.', status: 'in_progress', order_index: 2, completed_at: null, created_at: daysAgo(12) },
  { id: '70000000-0000-0000-0000-000000000003', project_id: '50000000-0000-0000-0000-000000000002', title: 'UI Planning', description: 'Define page structure, sections, and initial wireframes.', status: 'pending', order_index: 1, completed_at: null, created_at: daysAgo(6) }
];

const tasks = [
  { id: '80000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', title: 'Create lab report parser UI', description: 'Build upload screen and result preview components.', status: 'in_progress', assignee_id: '30000000-0000-0000-0000-000000000001', created_at: daysAgo(8), updated_at: daysAgo(1) },
  { id: '80000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', title: 'Prepare project milestone plan', description: 'Break project into development and review milestones.', status: 'completed', assignee_id: '20000000-0000-0000-0000-000000000001', created_at: daysAgo(12), updated_at: daysAgo(9) },
  { id: '80000000-0000-0000-0000-000000000003', project_id: '50000000-0000-0000-0000-000000000002', title: 'Draft Student Hub homepage sections', description: 'Hero, about, events, opportunities, testimonials, and footer.', status: 'pending', assignee_id: '20000000-0000-0000-0000-000000000001', created_at: daysAgo(4), updated_at: daysAgo(1) }
];

const messages = [
  { id: '90000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', sender_id: '10000000-0000-0000-0000-000000000001', message: 'Please share the current progress for the dashboard and report modules.', attachments: [], is_read: true, created_at: daysAgo(2) },
  { id: '90000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', sender_id: '20000000-0000-0000-0000-000000000001', message: 'Dashboard is 70% done. We are finalizing the report summary and reminders flow.', attachments: [], is_read: true, created_at: daysAgo(1.9) },
  { id: '90000000-0000-0000-0000-000000000003', project_id: '50000000-0000-0000-0000-000000000002', sender_id: '20000000-0000-0000-0000-000000000001', message: 'We will share the first website wireframe by tomorrow evening.', attachments: ["wireframe-link-placeholder"], is_read: false, created_at: daysAgo(0.3) }
];

const notifications = [
  { id: 'a0000000-0000-0000-0000-000000000001', user_id: '10000000-0000-0000-0000-000000000001', title: 'New message on MedAgent 360', message: 'Akhil replied in the project chat.', type: 'general', is_read: false, link: '/workspace/projects/50000000-0000-0000-0000-000000000001/messages', created_at: daysAgo(2) },
  { id: 'a0000000-0000-0000-0000-000000000002', user_id: '30000000-0000-0000-0000-000000000001', title: 'Task assigned', message: 'You have been assigned "Create lab report parser UI".', type: 'general', is_read: false, link: '/admin/projects/50000000-0000-0000-0000-000000000001', created_at: daysAgo(8) },
  { id: 'a0000000-0000-0000-0000-000000000003', user_id: '10000000-0000-0000-0000-000000000001', title: 'Quotation ready', message: 'A quotation has been prepared for your project.', type: 'general', is_read: true, link: '/workspace/projects/50000000-0000-0000-0000-000000000001', created_at: daysAgo(11) }
];

const deliverables = [
  { id: 'b0000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', title: 'MedAgent_360_SRS_v1.pdf', description: 'Initial software requirements and architecture document.', file_url: 'https://example.com/files/medagent-360-srs-v1.pdf', file_type: 'application/pdf', file_size: 2543000, version: 'v1', uploaded_by: '20000000-0000-0000-0000-000000000001', visibility: 'student', created_at: daysAgo(9) },
  { id: 'b0000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', title: 'Internal_UI_Review_Notes.docx', description: 'Internal design review notes for admin/freelancer team.', file_url: 'https://example.com/files/internal-ui-review-notes.docx', file_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', file_size: 842000, version: 'v1', uploaded_by: '30000000-0000-0000-0000-000000000001', visibility: 'internal', created_at: daysAgo(3) }
];

const quotations = [
  { id: 'c0000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', amount: 18000, breakdown: {"items":[{"label":"AI module development","amount":9000},{"label":"Dashboard + UI","amount":5000},{"label":"Report + documentation","amount":4000}]}, status: 'approved', notes: '50% advance + 50% on final delivery.', valid_until: daysFromNow(10), created_at: daysAgo(11), updated_at: daysAgo(9) },
  { id: 'c0000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000002', amount: 12000, breakdown: {"items":[{"label":"Website redesign","amount":8000},{"label":"Deployment + revisions","amount":4000}]}, status: 'draft', notes: 'Draft quotation for Student Hub website revamp.', valid_until: daysFromNow(15), created_at: daysAgo(2), updated_at: daysAgo(1) }
];

const payments = [
  { id: 'd0000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', quotation_id: 'c0000000-0000-0000-0000-000000000001', amount: 9000, payment_type: 'advance', status: 'paid', notes: 'Advance payment received via UPI.', receipt_url: 'https://example.com/receipts/medagent-advance.pdf', paid_at: daysAgo(10), created_at: daysAgo(10) },
  { id: 'd0000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', quotation_id: 'c0000000-0000-0000-0000-000000000001', amount: 9000, payment_type: 'final', status: 'pending', notes: 'Final payment pending after delivery.', receipt_url: null, paid_at: null, created_at: daysAgo(1) }
];

const contact_messages = [
  { id: 'e0000000-0000-0000-0000-000000000001', name: 'Rahul Verma', email: 'rahul.verma@example.com', subject: 'Need hackathon MVP support', message: 'I want a full-stack MVP for a hackathon idea and would like to discuss pricing.', is_read: false, created_at: daysAgo(4) },
  { id: 'e0000000-0000-0000-0000-000000000002', name: 'Sneha Kulkarni', email: 'sneha.k@example.com', subject: 'Mini project help', message: 'Need help with AI mini project including report and presentation.', is_read: true, created_at: daysAgo(9) }
];

const activities = [
  { id: 'f0000000-0000-0000-0000-000000000001', project_id: '50000000-0000-0000-0000-000000000001', user_id: '20000000-0000-0000-0000-000000000001', activity: 'project_created', metadata: {"source":"lead_conversion","project_name":"MedAgent 360"}, created_at: daysAgo(14) },
  { id: 'f0000000-0000-0000-0000-000000000002', project_id: '50000000-0000-0000-0000-000000000001', user_id: '20000000-0000-0000-0000-000000000001', activity: 'quotation_created', metadata: {"quotation_id":"c0000000-0000-0000-0000-000000000001","amount":18000}, created_at: daysAgo(11) },
  { id: 'f0000000-0000-0000-0000-000000000003', project_id: '50000000-0000-0000-0000-000000000001', user_id: '10000000-0000-0000-0000-000000000001', activity: 'payment_recorded', metadata: {"payment_id":"d0000000-0000-0000-0000-000000000001","amount":9000}, created_at: daysAgo(10) },
  { id: 'f0000000-0000-0000-0000-000000000004', project_id: '50000000-0000-0000-0000-000000000002', user_id: '20000000-0000-0000-0000-000000000001', activity: 'task_created', metadata: {"task_id":"80000000-0000-0000-0000-000000000003","title":"Draft Student Hub homepage sections"}, created_at: daysAgo(4) }
];

writeCsv('01_profiles.csv', profiles);
writeCsv('02_user_settings.csv', user_settings);
writeCsv('03_platform_settings.csv', platform_settings);
writeCsv('04_leads.csv', leads);
writeCsv('05_projects.csv', projects);
writeCsv('06_team_assignments.csv', team_assignments);
writeCsv('07_milestones.csv', milestones);
writeCsv('08_tasks.csv', tasks);
writeCsv('09_messages.csv', messages);
writeCsv('10_notifications.csv', notifications);
writeCsv('11_deliverables.csv', deliverables);
writeCsv('12_quotations.csv', quotations);
writeCsv('13_payments.csv', payments);
writeCsv('14_contact_messages.csv', contact_messages);
writeCsv('15_activities.csv', activities);
