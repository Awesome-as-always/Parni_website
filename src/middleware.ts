import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { logger } from './lib/logger';

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = url;
  
  logger.debug('Middleware processing path:', pathname);
  
  // Handle specific case for super-control
  if (pathname === '/blog/fiction/super-control') {
    logger.debug('Redirecting super-control URL');
    const newUrl = new URL('/super-control.html', request.url);
    return NextResponse.redirect(newUrl);
  }
  
  // Generic handling for blog posts
  if (pathname.startsWith('/blog/') && pathname !== '/blog' && !pathname.startsWith('/blog/search')) {
    logger.debug('Redirecting blog post URL');
    // Replace /blog/ with /view/
    const newPathname = pathname.replace('/blog/', '/view/');
    const newUrl = new URL(newPathname, request.url);
    return NextResponse.redirect(newUrl);
  }
  
  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/blog/:path*'],
}; 