import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type');

  if (token_hash && type) {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as 'email' | 'sms' | 'email_change' | 'phone_change',
    });

    if (!error) {
      // Email confirmed successfully — redirect to login
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('confirmed', 'true');
      return NextResponse.redirect(loginUrl);
    }
  }

  // If something goes wrong, redirect to login with error
  const loginUrl = new URL('/auth/login', request.url);
  loginUrl.searchParams.set('error', 'confirmation_failed');
  return NextResponse.redirect(loginUrl);
}
