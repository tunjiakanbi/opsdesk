import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, safeNext, verifySession } from "@/lib/session";

// Pages need a valid session: signed-out visitors go to /sign-in and come back afterwards.
// API routes (except sign-in/out) answer 401 instead. Routes that act also load the user from
// the database (getActor), so a deleted account can't keep using an old cookie.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/")) {
    if (session || pathname.startsWith("/api/auth/")) return NextResponse.next();
    return NextResponse.json({ error: "Your session has ended. Sign in again." }, { status: 401 });
  }

  if (pathname === "/sign-in") {
    if (!session) return NextResponse.next();
    return NextResponse.redirect(new URL(safeNext(request.nextUrl.searchParams.get("next")), request.url));
  }
  if (session) return NextResponse.next();

  const url = new URL("/sign-in", request.url);
  if (pathname !== "/") url.searchParams.set("next", `${pathname}${search}`);
  else if (search) url.searchParams.set("next", `/${search}`);
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except Next.js assets and files with an extension (icons, images, fonts).
  matcher: ["/api/:path*", "/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
