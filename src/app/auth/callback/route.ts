import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const redirect = requestUrl.searchParams.get('redirect');

  const origin = requestUrl.origin;

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/login?error=Missing+auth+code`);
  }

  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    console.error('OAuth callback exchange error:', exchangeError);
    return NextResponse.redirect(
      `${origin}/auth/login?error=${encodeURIComponent(exchangeError.message)}`
    );
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.redirect(`${origin}/auth/login?error=Unable+to+load+user`);
  }

  // 1. Fetch profile with a retry mechanism (trigger lag mitigation)
  let profile: { id: string; role: string } | null = null;
  let attempts = 0;
  
  while (attempts < 3 && !profile) {
    const { data } = await (supabase.from('profiles') as any)
      .select('id, role')
      .eq('id', user.id)
      .single();
      
    if (data) {
      profile = data;
    } else {
      attempts++;
      if (attempts < 3) await new Promise(r => setTimeout(r, 500)); // wait 500ms
    }
  }

  const adminClient = createAdminClient();

  // 2. Fallback: if profile still doesn't exist, safely upsert one
  if (!profile) {
    console.warn('Profile trigger delayed or failed. Manually upserting profile for OAuth user:', user.id);
    const { data: upsertedProfile, error: upsertError } = await (adminClient.from('profiles') as any)
      .upsert({
        id: user.id,
        email: user.email,
        name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student',
        role: 'student', // default
      })
      .select('id, role')
      .single();

    if (upsertError || !upsertedProfile) {
      console.error('Profile fallback creation failed:', upsertError);
      return NextResponse.redirect(`${origin}/auth/login?error=Profile+initialization+failed`);
    }
    profile = upsertedProfile;
  }

  // 3. Admin Allowlist Logic
  // Check if the user's email is in the ADMIN_EMAIL_ALLOWLIST and they aren't admin yet
  const allowlist = process.env.ADMIN_EMAIL_ALLOWLIST?.split(',').map(e => e.trim().toLowerCase()) || [];
  if (user.email && allowlist.includes(user.email.toLowerCase()) && profile!.role !== 'admin') {
    console.log(`Promoting ${user.email} to admin based on allowlist.`);
    
    await (adminClient.from('profiles') as any)
      .update({ role: 'admin' })
      .eq('id', user.id);
      
    profile!.role = 'admin'; // update locally for routing
  }

  // 4. Safe Redirect Validation (prevent open redirect vulnerability)
  if (redirect && redirect.startsWith('/')) {
    return NextResponse.redirect(`${origin}${redirect}`);
  }

  // 5. Role-based redirect
  switch (profile!.role) {
    case 'admin':
    case 'team_member':
      return NextResponse.redirect(`${origin}/admin`);
    case 'freelancer':
    case 'student':
    default:
      return NextResponse.redirect(`${origin}/workspace`);
  }
}