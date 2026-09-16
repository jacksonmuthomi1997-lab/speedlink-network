import { authenticate } from "@/lib/auth";
import { badRequest, jsonError, jsonOk, unauthorized } from "@/lib/http";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw badRequest("Request body must be valid JSON");
    }

    if (!body || typeof body !== "object") {
      throw badRequest("Request body must be an object");
    }

    const { email, password } = body as Record<string, unknown>;
    if (typeof email !== "string" || typeof password !== "string") {
      throw badRequest("Email and password are required");
    }

    const user = authenticate(email, password);
    if (!user) {
      throw unauthorized();
    }

    return jsonOk({ user });
  } catch (error) {
    return jsonError(error);
  }
}
