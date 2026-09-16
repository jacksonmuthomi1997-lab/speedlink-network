/**
 * HTTP error mapping used by every API route.
 *
 * The previous Speedlink-style Express handler did this:
 *
 *   const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
 *
 * `notFound` set `err.status = 404` but never called `res.status(404)`, so
 * unmatched routes (and any error that only set `err.status`) were returned
 * as HTTP 500. This helper always prefers the error's own status.
 */

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export function notFound(resource = "Resource"): HttpError {
  return new HttpError(404, `${resource} not found`);
}

export function badRequest(message: string, details?: unknown): HttpError {
  return new HttpError(400, message, details);
}

export function unauthorized(message = "Invalid credentials"): HttpError {
  return new HttpError(401, message);
}

export function conflict(message: string): HttpError {
  return new HttpError(409, message);
}

function readStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as { status?: unknown; statusCode?: unknown };
  const raw = candidate.status ?? candidate.statusCode;
  return typeof raw === "number" && raw >= 400 && raw < 600 ? raw : undefined;
}

export function statusFromError(error: unknown): number {
  return readStatus(error) ?? 500;
}

export function jsonError(error: unknown) {
  const status = statusFromError(error);
  const message =
    error instanceof Error && error.message
      ? error.message
      : "Internal server error";

  const payload: {
    success: false;
    error: string;
    details?: unknown;
  } = {
    success: false,
    error: status === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : message,
  };

  if (error instanceof HttpError && error.details !== undefined) {
    payload.details = error.details;
  }

  return Response.json(payload, { status });
}

export function jsonOk<T>(data: T, status = 200) {
  return Response.json({ success: true, ...data }, { status });
}
