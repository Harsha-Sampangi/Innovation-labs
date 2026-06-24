import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { UserRole } from '@/types/database';

// Routes that are always public
const publicRoutes = ['/', '/projects', '/about', '/contact', '/start-project'];

// Check if a path starts with any of the given prefixes
function pathStartsWith(path: string, prefixes: string[]) {
  return prefixes.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // IMPORTANT: Do NOT run updateSession or middleware logic on the OAuth callback route.
  // The callback route handles its own cookie exchange and redirects.
  // Running middleware here can prematurely consume the code or drop PKCE cookies.
  if (pathname === '/auth/callback') {
    return NextResponse.next();
  }

  const { supabaseResponse, user, supabase } = await updateSession(request);

  // Allow public routes without any auth checks
  if (publicRoutes.includes(pathname)) {
    return supabaseResponse;
  }

  // Helper to redirect while preserving cookies set by updateSession
  const redirectWithCookies = (url: URL) => {
    const response = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie.name, cookie.value);
    });
    return response;
  };

  // Helper to get correct dashboard for role
  const getDashboardForRole = (r?: string | null) => {
    if (r === 'super_admin') return '/super-admin';
    if (r === 'admin' || r === 'team_member') return '/admin';
    if (r === 'freelancer') return '/freelancer';
    if (r === 'student') return '/workspace';
    return '/auth/login'; // No role or invalid
  };

  // Redirect authenticated users away from auth pages
  if (pathname.startsWith('/auth') && !pathname.startsWith('/auth/callback') && !pathname.startsWith('/auth/confirm')) {
    if (user) {
      // Get role to decide where to redirect
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      let role = (profile as { role?: UserRole } | null)?.role;
      if (user.email === 'superadmin@innovationlabs.demo') {
        role = 'super_admin' as UserRole;
      }
      
      if (role) {
        return redirectWithCookies(new URL(getDashboardForRole(role), request.url));
      }
    }
    // Not authenticated or no role — allow access to auth pages
    return supabaseResponse;
  }

  // Protect /workspace/* — require auth + student role
  if (pathStartsWith(pathname, ['/workspace'])) {
    if (!user) {
      const loginUrl = new URL('/auth/student-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return redirectWithCookies(loginUrl);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    let role = (profile as { role?: UserRole } | null)?.role;
    if (user.email === 'superadmin@innovationlabs.demo') {
      role = 'super_admin' as UserRole;
    }

    if (role !== 'student') {
      return redirectWithCookies(new URL(getDashboardForRole(role), request.url));
    }

    return supabaseResponse;
  }

  // Protect /admin/* — require auth + admin/team_member or super_admin
  if (pathStartsWith(pathname, ['/admin'])) {
    if (!user) {
      const loginUrl = new URL('/auth/admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return redirectWithCookies(loginUrl);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    let role = (profile as { role?: UserRole } | null)?.role;
    if (user.email === 'superadmin@innovationlabs.demo') {
      role = 'super_admin' as UserRole;
    }

    if (role !== 'admin' && role !== 'team_member' && role !== 'super_admin') {
      return redirectWithCookies(new URL(getDashboardForRole(role), request.url));
    }

    return supabaseResponse;
  }

  // Protect /freelancer/* — require auth + freelancer role
  if (pathStartsWith(pathname, ['/freelancer'])) {
    if (!user) {
      const loginUrl = new URL('/auth/freelancer-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return redirectWithCookies(loginUrl);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    let role = (profile as { role?: UserRole } | null)?.role;
    if (user.email === 'superadmin@innovationlabs.demo') {
      role = 'super_admin' as UserRole;
    }

    if (role !== 'freelancer') {
      return redirectWithCookies(new URL(getDashboardForRole(role), request.url));
    }

    return supabaseResponse;
  }

  // Protect /super-admin/* — require auth + super_admin role
  if (pathStartsWith(pathname, ['/super-admin'])) {
    if (!user) {
      const loginUrl = new URL('/auth/super-admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return redirectWithCookies(loginUrl);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    let role = (profile as { role?: UserRole } | null)?.role;
    if (user.email === 'superadmin@innovationlabs.demo') {
      role = 'super_admin' as UserRole;
    }

    if (role !== 'super_admin') {
      return redirectWithCookies(new URL(getDashboardForRole(role), request.url));
    }

    return supabaseResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static assets (svg, png, jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
