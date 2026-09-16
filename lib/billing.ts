import { DEMO_CUSTOMER } from "./auth.ts";
import { badRequest, conflict, notFound } from "./http.ts";
import { formatKes, getPlan } from "./plans.ts";

export type InvoiceStatus = "open" | "paid" | "overdue";
export type PaymentMethod = "mpesa";

export type Invoice = {
  id: string;
  accountNumber: string;
  planId: string;
  periodStart: string;
  periodEnd: string;
  issuedAt: string;
  dueDate: string;
  amountKes: number;
  status: Exclude<InvoiceStatus, "overdue">;
  paidAt: string | null;
  receipt: string | null;
};

export type Payment = {
  id: string;
  invoiceId: string;
  accountNumber: string;
  amountKes: number;
  method: PaymentMethod;
  phone: string;
  receipt: string;
  paidAt: string;
};

export type BillingSnapshot = {
  accountNumber: string;
  customerName: string;
  phone: string;
  planId: string;
  planName: string;
  planSpeed: string;
  monthlyKes: number;
  amountDueKes: number;
  nextInvoiceOn: string;
  serviceStatus: "active" | "past_due";
  invoices: Array<Invoice & { displayStatus: InvoiceStatus }>;
  payments: Payment[];
};

const OPEN_INVOICE_ID = "INV-2026-09";

function seedInvoices(): Invoice[] {
  return [
    {
      id: OPEN_INVOICE_ID,
      accountNumber: DEMO_CUSTOMER.accountNumber,
      planId: DEMO_CUSTOMER.planId,
      periodStart: "2026-09-01",
      periodEnd: "2026-09-30",
      issuedAt: "2026-09-01",
      dueDate: "2026-09-25",
      amountKes: 3499,
      status: "open",
      paidAt: null,
      receipt: null,
    },
    {
      id: "INV-2026-08",
      accountNumber: DEMO_CUSTOMER.accountNumber,
      planId: DEMO_CUSTOMER.planId,
      periodStart: "2026-08-01",
      periodEnd: "2026-08-31",
      issuedAt: "2026-08-01",
      dueDate: "2026-08-25",
      amountKes: 3499,
      status: "paid",
      paidAt: "2026-08-18T09:14:00.000Z",
      receipt: "QH8SPEED18",
    },
    {
      id: "INV-2026-07",
      accountNumber: DEMO_CUSTOMER.accountNumber,
      planId: DEMO_CUSTOMER.planId,
      periodStart: "2026-07-01",
      periodEnd: "2026-07-31",
      issuedAt: "2026-07-01",
      dueDate: "2026-07-25",
      amountKes: 3499,
      status: "paid",
      paidAt: "2026-07-12T16:02:00.000Z",
      receipt: "QG7SPEED12",
    },
  ];
}

function seedPayments(): Payment[] {
  return [
    {
      id: "PAY-2026-08",
      invoiceId: "INV-2026-08",
      accountNumber: DEMO_CUSTOMER.accountNumber,
      amountKes: 3499,
      method: "mpesa",
      phone: "254712345678",
      receipt: "QH8SPEED18",
      paidAt: "2026-08-18T09:14:00.000Z",
    },
    {
      id: "PAY-2026-07",
      invoiceId: "INV-2026-07",
      accountNumber: DEMO_CUSTOMER.accountNumber,
      amountKes: 3499,
      method: "mpesa",
      phone: "254712345678",
      receipt: "QG7SPEED12",
      paidAt: "2026-07-12T16:02:00.000Z",
    },
  ];
}

let invoices = seedInvoices();
let payments = seedPayments();

export function resetBillingStore() {
  invoices = seedInvoices();
  payments = seedPayments();
}

export function normalizeKenyaMpesaPhone(phone: string): string | null {
  const digits = phone.replace(/[\s-]/g, "");
  const stripped = digits.replace(/^\+/, "");
  if (/^2547\d{8}$/.test(stripped)) return stripped;
  if (/^07\d{8}$/.test(stripped)) return `254${stripped.slice(1)}`;
  if (/^7\d{8}$/.test(stripped)) return `254${stripped}`;
  return null;
}

export function displayInvoiceStatus(
  invoice: Invoice,
  now = new Date(),
): InvoiceStatus {
  if (invoice.status === "paid") return "paid";
  const due = new Date(`${invoice.dueDate}T23:59:59.000Z`);
  return due < now ? "overdue" : "open";
}

function nextInvoiceDate(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const next = new Date(Date.UTC(year, month + 1, 1));
  return next.toISOString().slice(0, 10);
}

function mpesaReceipt() {
  return `SLP${Date.now().toString(36).toUpperCase()}`;
}

export function getBillingSnapshot(
  accountNumber = DEMO_CUSTOMER.accountNumber,
  now = new Date(),
): BillingSnapshot {
  const account = accountNumber.trim().toUpperCase();
  if (account !== DEMO_CUSTOMER.accountNumber) {
    throw notFound("Account");
  }

  const plan = getPlan(DEMO_CUSTOMER.planId);
  if (!plan) {
    throw notFound("Plan");
  }

  const accountInvoices = invoices
    .filter((invoice) => invoice.accountNumber === account)
    .map((invoice) => ({
      ...invoice,
      displayStatus: displayInvoiceStatus(invoice, now),
    }))
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  const amountDueKes = accountInvoices
    .filter((invoice) => invoice.displayStatus !== "paid")
    .reduce((sum, invoice) => sum + invoice.amountKes, 0);

  const pastDue = accountInvoices.some(
    (invoice) => invoice.displayStatus === "overdue",
  );

  return {
    accountNumber: account,
    customerName: DEMO_CUSTOMER.name,
    phone: DEMO_CUSTOMER.phone,
    planId: plan.id,
    planName: plan.name,
    planSpeed: plan.speed,
    monthlyKes: plan.priceKes,
    amountDueKes,
    nextInvoiceOn: nextInvoiceDate(now),
    serviceStatus: pastDue ? "past_due" : "active",
    invoices: accountInvoices,
    payments: payments
      .filter((payment) => payment.accountNumber === account)
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt)),
  };
}

export function payInvoice(input: {
  accountNumber?: string;
  invoiceId?: unknown;
  method?: unknown;
  phone?: unknown;
  now?: Date;
}) {
  const accountNumber = String(
    input.accountNumber ?? DEMO_CUSTOMER.accountNumber,
  )
    .trim()
    .toUpperCase();
  const snapshot = getBillingSnapshot(accountNumber, input.now);

  if (typeof input.invoiceId !== "string" || !input.invoiceId.trim()) {
    throw badRequest("invoiceId is required");
  }
  if (input.method !== "mpesa") {
    throw badRequest("Only M-Pesa payments are supported", {
      method: "Use method \"mpesa\"",
    });
  }
  if (typeof input.phone !== "string") {
    throw badRequest("A Kenyan M-Pesa phone number is required");
  }

  const phone = normalizeKenyaMpesaPhone(input.phone);
  if (!phone) {
    throw badRequest("Enter a valid Safaricom number (07xx or 2547xx)");
  }

  const invoice = invoices.find(
    (row) => row.id === input.invoiceId && row.accountNumber === accountNumber,
  );
  if (!invoice) {
    throw notFound("Invoice");
  }
  if (invoice.status === "paid") {
    throw conflict(`Invoice ${invoice.id} is already paid`);
  }

  const paidAt = (input.now ?? new Date()).toISOString();
  const receipt = mpesaReceipt();
  invoice.status = "paid";
  invoice.paidAt = paidAt;
  invoice.receipt = receipt;

  const payment: Payment = {
    id: `PAY-${invoice.id}`,
    invoiceId: invoice.id,
    accountNumber,
    amountKes: invoice.amountKes,
    method: "mpesa",
    phone,
    receipt,
    paidAt,
  };
  payments = [payment, ...payments];

  return {
    payment,
    invoice: {
      ...invoice,
      displayStatus: "paid" as const,
    },
    amountDueKes: getBillingSnapshot(accountNumber, input.now).amountDueKes,
    message: `M-Pesa payment of ${formatKes(invoice.amountKes)} received. Receipt ${receipt}.`,
    accountNumber: snapshot.accountNumber,
  };
}

export function billingSummaryLine(snapshot: BillingSnapshot) {
  if (snapshot.amountDueKes <= 0) {
    return `All paid up. Next invoice on ${snapshot.nextInvoiceOn}.`;
  }
  return `${formatKes(snapshot.amountDueKes)} due`;
}
