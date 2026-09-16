import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { conflict, jsonError, jsonOk, statusFromError } from "../lib/http.ts";
import {
  displayInvoiceStatus,
  getBillingSnapshot,
  normalizeKenyaMpesaPhone,
  payInvoice,
  resetBillingStore,
} from "../lib/billing.ts";

beforeEach(() => {
  resetBillingStore();
});

describe("M-Pesa phone numbers", () => {
  it("accepts 07, 7, and 2547 forms", () => {
    assert.equal(normalizeKenyaMpesaPhone("0712345678"), "254712345678");
    assert.equal(normalizeKenyaMpesaPhone("712345678"), "254712345678");
    assert.equal(normalizeKenyaMpesaPhone("+254 712 345 678"), "254712345678");
  });

  it("rejects landlines and junk", () => {
    assert.equal(normalizeKenyaMpesaPhone("020123456"), null);
    assert.equal(normalizeKenyaMpesaPhone("not-a-phone"), null);
  });
});

describe("invoice status", () => {
  it("marks an unpaid invoice overdue after the due date", () => {
    const invoice = getBillingSnapshot().invoices.find((row) => row.id === "INV-2026-09");
    assert.ok(invoice);
    assert.equal(displayInvoiceStatus(invoice, new Date("2026-09-16T12:00:00.000Z")), "open");
    assert.equal(displayInvoiceStatus(invoice, new Date("2026-09-26T00:00:00.000Z")), "overdue");
  });
});

describe("billing snapshot", () => {
  it("shows KES 3,499 due on the September Home 100 invoice", () => {
    const snapshot = getBillingSnapshot("SL-20418", new Date("2026-09-16T12:00:00.000Z"));
    assert.equal(snapshot.amountDueKes, 3499);
    assert.equal(snapshot.planName, "Home 100");
    assert.equal(snapshot.serviceStatus, "active");
    assert.equal(snapshot.invoices[0]?.id, "INV-2026-09");
    assert.equal(snapshot.invoices[0]?.displayStatus, "open");
  });

  it("404s unknown accounts instead of crashing", () => {
    assert.throws(() => getBillingSnapshot("SL-00000"), { status: 404 });
  });
});

describe("pay invoice", () => {
  it("settles the open invoice over M-Pesa and zeros the balance", () => {
    const result = payInvoice({
      invoiceId: "INV-2026-09",
      method: "mpesa",
      phone: "0712345678",
      now: new Date("2026-09-16T10:00:00.000Z"),
    });
    assert.equal(result.amountDueKes, 0);
    assert.equal(result.invoice.displayStatus, "paid");
    assert.match(result.payment.receipt, /^SLP/);
    assert.equal(getBillingSnapshot().amountDueKes, 0);
  });

  it("returns 409 when the invoice is already paid", () => {
    payInvoice({
      invoiceId: "INV-2026-09",
      method: "mpesa",
      phone: "0712345678",
    });
    assert.throws(
      () =>
        payInvoice({
          invoiceId: "INV-2026-09",
          method: "mpesa",
          phone: "0712345678",
        }),
      { status: 409 },
    );
  });

  it("returns 404 for a missing invoice and 400 for a bad phone", () => {
    assert.throws(
      () =>
        payInvoice({
          invoiceId: "INV-MISSING",
          method: "mpesa",
          phone: "0712345678",
        }),
      { status: 404 },
    );
    assert.throws(
      () =>
        payInvoice({
          invoiceId: "INV-2026-09",
          method: "mpesa",
          phone: "020111",
        }),
      { status: 400 },
    );
  });
});

describe("billing HTTP mapping", () => {
  it("returns a 200 billing payload", async () => {
    const response = jsonOk({ billing: getBillingSnapshot() });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.billing.amountDueKes, 3499);
  });

  it("keeps 404/409 on billing errors instead of promoting them to 500", async () => {
    try {
      getBillingSnapshot("SL-00000");
    } catch (error) {
      const response = jsonError(error);
      assert.equal(response.status, 404);
    }

    const conflictResponse = jsonError(conflict("Invoice INV-2026-09 is already paid"));
    assert.equal(conflictResponse.status, 409);
    assert.equal(statusFromError(conflict("Invoice INV-2026-09 is already paid")), 409);
  });
});
