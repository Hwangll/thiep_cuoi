import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getAdminCredentials, isAdminAuthorizationValid } from "@/lib/admin-auth";

export function proxy(request: NextRequest) {
  const credentials = getAdminCredentials();

  if (!credentials) {
    return new NextResponse("Admin access is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (!isAdminAuthorizationValid(request.headers.get("authorization"), credentials)) {
    return new NextResponse("Authentication required.", {
      status: 401,
      headers: {
        "Cache-Control": "no-store",
        "WWW-Authenticate": 'Basic realm="Wedding admin", charset="UTF-8"',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
