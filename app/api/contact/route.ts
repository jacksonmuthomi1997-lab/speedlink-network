import { badRequest, jsonError, jsonOk } from "@/lib/http";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

    const { name, email, phone, message } = body as Record<string, unknown>;
    const errors: Record<string, string> = {};

    if (typeof name !== "string" || name.trim().length < 2) {
      errors.name = "Name is required";
    }
    if (typeof email !== "string" || !EMAIL_RE.test(email)) {
      errors.email = "A valid email is required";
    }
    if (typeof message !== "string" || message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters";
    }
    if (phone !== undefined && phone !== "" && typeof phone !== "string") {
      errors.phone = "Phone must be a string";
    }

    if (Object.keys(errors).length > 0) {
      throw badRequest("Please correct the highlighted fields", errors);
    }

    return jsonOk(
      {
        ticketId: `SL-${Date.now().toString(36).toUpperCase()}`,
        message: "Thanks — a Speedlink advisor will contact you shortly.",
      },
      201,
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET() {
  return jsonError(badRequest("Use POST to submit a support request"));
}
