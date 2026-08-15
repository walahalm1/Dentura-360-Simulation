import { NextResponse, NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Environment variable for JWT secret should be set in .env.local
const JWT_SECRET = process.env.JWT_SECRET || 'default_jwt_secret_change_this';

// Paths that don't require authentication
const publicPaths = [
  '/login',
  '/api-docs',
  // '/api/assessments',
  '/useage',
  '/signup',
  '/register',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/signup',
  '/api/auth/set-cookie',
  '/api/auth/remove-cookie',
  '/api/auth/me',
  '/',
  '/favicon.ico',
  '/_next',
  '/_static',
  '/_vercel',
  '/360-assets',
];

// API paths that require specific roles
const roleProtectedPaths = {
  '/api/admin': ['admin'],
  '/api/instructor': ['admin', 'instructor'],
  '/admin': ['admin'],
  '/instructor': ['admin', 'instructor'],
};

// Helper function to check if path is public
function isPublicPath(pathname: string): boolean {
  return publicPaths.some(path => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname === path || pathname.startsWith(path + '/');
  });
}

// Helper function to check if path is static asset
function isStaticAsset(pathname: string): boolean {
  return pathname.startsWith('/_next/') || 
         pathname.startsWith('/static/') ||
         pathname.startsWith('/360-assets/') ||
         pathname.startsWith('/placeholder') ||
         pathname.includes('.') && 
         !pathname.includes('/api/');
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Log all requests for debugging
  console.log(`[Middleware] ${request.method} ${pathname} - ${new Date().toISOString()}`);

  // Skip middleware for static assets and 360-assets
  if (isStaticAsset(pathname) || pathname.startsWith('/360-assets/')) {
    // console.log(`[Middleware] Skipping middleware for static asset: ${pathname}`);
    return NextResponse.next();
  }

  // Check if the path is public
  if (isPublicPath(pathname)) {
    // console.log(`[Middleware] Public path, skipping auth: ${pathname}`);
    return NextResponse.next();
  }

  // Get the JWT token from the cookies or Authorization header
  const token = request.cookies.get('token')?.value || 
                request.headers.get('Authorization')?.split('Bearer ')[1];

  // console.log(`[Middleware] Processing authenticated request: ${pathname} (token: ${token ? 'present' : 'missing'})`);

  // If there's no token, redirect to login
  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    // Create a secret key for JWT verification (Edge Runtime compatible)
    const secret = new TextEncoder().encode(JWT_SECRET);
    
    // Verify the token using jose (Edge Runtime compatible)
    const { payload } = await jwtVerify(token, secret);

    // Check role-based access
    for (const [protectedPath, allowedRoles] of Object.entries(roleProtectedPaths)) {
      if (pathname.startsWith(protectedPath) && !allowedRoles.includes(payload.role as string)) {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json(
            { error: 'Insufficient permissions' },
            { status: 403 }
          );
        }
        return NextResponse.redirect(new URL('/', request.url));
      }
    }

    // Add user info to the request headers for use in API routes
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId as string);
    requestHeaders.set('x-user-role', payload.role as string);
    requestHeaders.set('x-user-email', payload.email as string);
    requestHeaders.set('x-user-first-name', payload.firstName as string);
    requestHeaders.set('x-user-last-name', payload.lastName as string);

    // console.log(`[Middleware] Authenticated user: ${payload.email} (${payload.role}) accessing ${pathname}`);

    // Continue with the request
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      }
    });
    
  } catch (error) {
    // If token is invalid, clear the cookie and redirect
    console.error('Token verification failed:', error);
    
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }
    
    // For non-API routes, redirect to login
    const response = NextResponse.redirect(new URL('/login', request.url));
    
    // Clear the invalid token cookie
    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    
    return response;
  }
}

// Configure the middleware to run only on specific paths
// Using negative matching to exclude static files and public assets
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - 360-assets (360 video/image assets)
     * - placeholder files
     * - other static files with extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|360-assets|placeholder|.*\\.).*)',
  ],
};