
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { sessionMng, checkUserAdmin } from './lib/service/manageSession';

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/verify-email',
  '/api/session',
  '/api/login',
  '/api/webauthn/login-verify', 
  '/post-image',
  '/privacy-policy',
  '/T_&_C',
  '/guidelines',
  '/whats-new',
  '/change-log',
  '/feedback',
  '/support',
  '/about',
  '/blog',
  '/creators',
  '/offline',
  '/banned',
 '/discover',
  '/feed',
  '/ritual',
  '/search',
  '/learn-more',
  '/be-a-creator',
  '/vip',
   '/vip/creator',
];

const prohibitedRoutes = [
  '/auth/login',
  '/auth/register',
  '/auth/verify-email',
];

const publicRoutePrefixes = [
  '/auth',
  '/api/proxy',
  '/api/image-proxy',
  '/api/simple-image-proxy',
];

const adminRoutes = [
  '/mmeko',
];

const PUBLIC_PROFILE_ROUTE = /^\/@[^/]+$/;

// Top-level app routes. Any OTHER single-segment path (/username) is a public creator/fan profile.
const RESERVED_ROOTS = new Set([
  'T_&_C', 'about', 'api', 'auth', 'banned', 'be-a-creator', 'blog', 'buy-gold', 'change-log',
  'collections', 'createcreator', 'creator', 'creators', 'discover', 'explorer', 'fans', 'feed',
  'feedback', 'following', 'gold', 'goldstat', 'guidelines', 'learn-more', 'login', 'message',
  'mmeko', 'notifications', 'offline', 'page', 'portfolio', 'post', 'privacy-policy', 'quickchat',
  'refer-and-earn', 'ritual', 'search', 'settings', 'support', 'test-middleware', 'upload',
  'upload-ritual', 'verify-creators', 'vip', 'whats-new', 'robots.txt', 'sitemap.xml', 'llms.txt',
]);

const isProfilePath = (p: string) => {
  const m = /^\/([^/]+)$/.exec(p);
  if (!m) return false;
  let seg = m[1];
  try { seg = decodeURIComponent(seg); } catch {}
  return !RESERVED_ROOTS.has(seg.replace(/^@/, '')) && !RESERVED_ROOTS.has(seg);
};

const PUBLIC_FILE = /\.(.*)$/;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_FILE.test(pathname)) {
    const res = NextResponse.next();
    const refreshed = await sessionMng(request);
    if (refreshed) {
      res.cookies.set('session', refreshed, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    return res;
  }

  // const isPublicProfileRoute = PUBLIC_PROFILE_ROUTE.test(pathname); 
  // const isPublicRoute =
  //   publicRoutes.includes(pathname) ||
  //   publicRoutePrefixes.some((prefix) => pathname.startsWith(prefix)) ||
  //   isPublicProfileRoute; 

  const isPublicRoute =
  publicRoutes.includes(pathname) ||
  publicRoutePrefixes.some((prefix) => pathname.startsWith(prefix)) ||
  PUBLIC_PROFILE_ROUTE.test(pathname) ||
  isProfilePath(pathname) ||
  pathname.startsWith('/page/') ||
  pathname.startsWith('/portfolio/') ||
  pathname.startsWith('/post/') ||
  pathname.startsWith('/blog/') ||
  pathname.startsWith('/ritual/'); 
  
  const isProhibitedRoute = prohibitedRoutes.some((route) => pathname === route);
  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route));

  const authToken =
    request.cookies.get('session')?.value ||
    request.cookies.get('auth_token')?.value;

  const refreshed = await sessionMng(request);

  const createResponse = (url: string, redirect = true) => {
    const res = redirect
      ? NextResponse.redirect(new URL(url, request.url))
      : NextResponse.next();
    if (refreshed) {
      res.cookies.set('session', refreshed, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    return res;
  };

  if (!authToken) {
    if (isPublicRoute) {
      return createResponse('', false);
    }
    return createResponse('/auth/login');
  }

  if (isProhibitedRoute) {
    return createResponse('/');
  }

  if (isAdminRoute) {
    const isAdmin = await checkUserAdmin(request);
    if (!isAdmin) {
      return createResponse('/');
    }
    return createResponse('', false);
  }

  return createResponse('', false);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.css$|.*\\.js$).*)',
    '/',
  ],
};