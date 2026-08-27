import { jsonError, jsonOk } from "@/lib/http";
import { PLANS } from "@/lib/plans";

export async function GET() {
  try {
    return jsonOk({ count: PLANS.length, plans: PLANS });
  } catch (error) {
    return jsonError(error);
  }
}
