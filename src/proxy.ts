import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("session-token")?.value;

  // Paths requiring authentication
  const protectedPrefixes = [
    "/dashboard",
    "/resume",
    "/ats",
    "/interview",
    "/reports",
    "/settings",
    "/profile"
  ];
  
  // Paths restricted to unauthenticated guests
  const authPrefixes = ["/login", "/register"];

  const isProtected = protectedPrefixes.some((prefix) => 
    pathname === prefix || pathname.startsWith(prefix + "/")
  );
  
  const isAuthPath = authPrefixes.some((prefix) => 
    pathname === prefix || pathname.startsWith(prefix + "/")
  );

  // 1. Unauthenticated user trying to access protected content -> redirect to login
  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated user trying to access login/register -> redirect to dashboard
  if (isAuthPath && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/resume/:path*",
    "/ats/:path*",
    "/interview/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/profile/:path*",
    "/login",
    "/register"
  ],
};
