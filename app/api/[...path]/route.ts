import { jsonError, notFound } from "@/lib/http";

async function missing() {
  return jsonError(notFound("Endpoint"));
}

export const GET = missing;
export const POST = missing;
export const PUT = missing;
export const PATCH = missing;
export const DELETE = missing;
