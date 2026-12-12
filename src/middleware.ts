import { type NextRequest, NextResponse } from 'next/server';
import type { UserRole } from '@/types/database';

// Routes that are always public
const publicRoutes = ['/', '/projects', '/about', '/contact', '/start-project'];

function pathStartsWith(path: string, prefixes: string[]) {
  return prefixes.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
}

function parseJwt(token: string): { uid?: string; role?: UserRole; email?: string } | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const parsed = JSON.parse(jsonPayload);
    return {
      uid: parsed.user_id || parsed.sub || parsed.uid,
      role: parsed.role,
      email: parsed.email,
    };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes without any auth checks
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Allow static files, api routes, and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get('__session')?.value;
  const sessionUser = sessionCookie ? parseJwt(sessionCookie) : null;
  const isAuthenticated = !!sessionUser?.uid;
  const role = sessionUser?.role;

  const getDashboardForRole = (r?: string | null) => {
    if (r === 'super_admin') return '/super-admin';
    if (r === 'admin' || r === 'team_member') return '/admin';
    if (r === 'freelancer') return '/freelancer';
    if (r === 'student') return '/workspace';
    return '/auth/login';
  };

  // Redirect authenticated users away from auth pages
  if (pathname.startsWith('/auth') && !pathname.startsWith('/auth/callback') && !pathname.startsWith('/auth/confirm')) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
    }
    return NextResponse.next();
  }

  // Protect /workspace/* — require auth
  if (pathStartsWith(pathname, ['/workspace'])) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/auth/student-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role && role !== 'student' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
    }
    return NextResponse.next();
  }

  // Protect /admin/* — require auth + admin / team_member / super_admin
  if (pathStartsWith(pathname, ['/admin'])) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/auth/admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role && role !== 'admin' && role !== 'team_member' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
    }
    return NextResponse.next();
  }

  // Protect /freelancer/* — require auth + freelancer / super_admin
  if (pathStartsWith(pathname, ['/freelancer'])) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/auth/freelancer-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role && role !== 'freelancer' && role !== 'super_admin') {
      return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
    }
    return NextResponse.next();
  }

  // Protect /super-admin/* — require auth + super_admin
  if (pathStartsWith(pathname, ['/super-admin'])) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/auth/admin-login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (role && role !== 'super_admin') {
      return NextResponse.redirect(new URL(getDashboardForRole(role), request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
