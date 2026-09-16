import { jsonError, jsonOk, notFound } from "@/lib/http";
import { getPlan } from "@/lib/plans";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const plan = getPlan(id);
    if (!plan) {
      throw notFound("Plan");
    }
    return jsonOk({ plan });
  } catch (error) {
    return jsonError(error);
  }
}
