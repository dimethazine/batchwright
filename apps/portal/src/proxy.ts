import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: no cookie means not signed in, so skip straight to login.
// Pages still verify the session itself with requireUser().
export function proxy(request: NextRequest) {
  if (!request.cookies.has("northwind_session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/locations/:path*"] };
