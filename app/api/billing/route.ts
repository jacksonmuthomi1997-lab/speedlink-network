import { DEMO_CUSTOMER } from "@/lib/auth";
import { getBillingSnapshot } from "@/lib/billing";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const accountNumber =
      url.searchParams.get("account") ?? DEMO_CUSTOMER.accountNumber;
    return jsonOk({ billing: getBillingSnapshot(accountNumber) });
  } catch (error) {
    return jsonError(error);
  }
}
