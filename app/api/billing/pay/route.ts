import { DEMO_CUSTOMER } from "@/lib/auth";
import { payInvoice } from "@/lib/billing";
import { badRequest, jsonError, jsonOk } from "@/lib/http";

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

    const { accountNumber, invoiceId, method, phone } = body as Record<
      string,
      unknown
    >;

    const result = payInvoice({
      accountNumber:
        typeof accountNumber === "string"
          ? accountNumber
          : DEMO_CUSTOMER.accountNumber,
      invoiceId,
      method,
      phone,
    });

    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
