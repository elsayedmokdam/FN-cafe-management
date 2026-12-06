import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const PUBLIC_ROUTES = ["/signin", "/login", "/forgot-password", "/menu"];

const matches = (pathname: string, route: string) =>
  pathname === route || pathname.startsWith(`${route}/`);

export async function proxy(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname, search } = req.nextUrl;

  if (pathname === "/login") {
    return NextResponse.redirect(new URL(`/signin${search}`, req.url));
  }

  const expired = !!token?.sessionExpires && Date.now() > token.sessionExpires;
  const isAuth = !!token && !token.error && !expired;

  // Separate customer website (/menu*) and auth pages are always public
  if (PUBLIC_ROUTES.some((route) => matches(pathname, route))) {
    if (pathname === "/signin" && isAuth) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // Root redirects authenticated users to /dashboard, guests to /menu (or /signin)
  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(isAuth ? "/dashboard" : "/signin", req.url),
    );
  }

  if (!isAuth) {
    const url = new URL("/signin", req.url);
    url.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
