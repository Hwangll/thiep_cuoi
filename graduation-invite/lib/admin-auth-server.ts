import "server-only";

import { headers } from "next/headers";

import { getAdminCredentials, isAdminAuthorizationValid } from "@/lib/admin-auth";

export async function requireAdminRequest() {
  const credentials = getAdminCredentials();

  if (!credentials) {
    throw new Error("Admin access is not configured.");
  }

  const requestHeaders = await headers();

  if (!isAdminAuthorizationValid(requestHeaders.get("authorization"), credentials)) {
    throw new Error("Unauthorized admin request.");
  }
}
