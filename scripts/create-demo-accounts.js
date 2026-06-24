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

const DEMO_ACCOUNTS = [
  { email: 'student@innovationlabs.demo', password: 'password123', role: 'student', name: 'Demo Student' },
  { email: 'admin@innovationlabs.demo', password: 'password123', role: 'admin', name: 'Demo Admin' },
  { email: 'freelancer@innovationlabs.demo', password: 'password123', role: 'freelancer', name: 'Demo Freelancer' },
  { email: 'superadmin@innovationlabs.demo', password: 'password123', role: 'admin', name: 'Demo Super Admin' },
];

async function createDemoAccounts() {
  console.log('Starting demo accounts creation...');

  for (const account of DEMO_ACCOUNTS) {
    console.log(`\nProcessing ${account.email} (${account.role})...`);
    
    // 1. Create or get user from Auth
    let userId;
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: { name: account.name }
    });

    if (authError) {
      if (authError.message.includes('already') || authError.message.includes('exists')) {
        console.log(`User ${account.email} already exists in Auth. Fetching ID...`);
        // Find the user ID
        const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
        if (listError) {
          console.error(`Failed to list users: ${listError.message}`);
          continue;
        }
        const existingUser = usersData.users.find(u => u.email === account.email);
        if (existingUser) {
          userId = existingUser.id;
        } else {
          console.error(`Could not find existing user ${account.email}`);
          continue;
        }
      } else {
        console.error(`Error creating auth user: ${authError.message}`);
        continue;
      }
    } else {
      userId = authData.user.id;
      console.log(`Created auth user ${account.email} with ID ${userId}`);
    }

    // Wait a moment for trigger to potentially create the profile
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 2. Upsert Profile with specific role
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        email: account.email,
        name: account.name,
        role: account.role,
        is_active: true
      }, { onConflict: 'id' });

    if (profileError) {
      console.error(`Error updating profile for ${account.email}: ${profileError.message}`);
    } else {
      console.log(`Successfully updated profile for ${account.email} with role ${account.role}`);
    }
  }

  console.log('\nDemo accounts creation completed.');
  console.log('\nCredentials:');
  DEMO_ACCOUNTS.forEach(acc => {
    console.log(`- Role: ${acc.role} | Email: ${acc.email} | Password: ${acc.password}`);
  });
}

createDemoAccounts();
