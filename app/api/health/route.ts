import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    return jsonOk({
      status: "ok",
      service: "speedlink-network",
      time: new Date().toISOString(),
    });
  } catch (error) {
    return jsonError(error);
  }
}
