"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { BillingSnapshot } from "@/lib/billing";
import { formatKes } from "@/lib/plans";

type PayState =
  | { kind: "idle" }
  | { kind: "sending"; phone: string }
  | { kind: "success"; message: string; receipt: string }
  | { kind: "error"; message: string };

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00.000Z`).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status: string) {
  if (status === "paid") return "text-emerald-300";
  if (status === "overdue") return "text-amber-300";
  return "text-cyan-300";
}

export function BillingPortal() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [billing, setBilling] = useState<BillingSnapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [payState, setPayState] = useState<PayState>({ kind: "idle" });
  const [phone, setPhone] = useState("0712345678");

  async function loadBilling() {
    const response = await fetch("/api/billing");
    const data = (await response.json()) as {
      success: boolean;
      billing?: BillingSnapshot;
      error?: string;
    };
    if (!response.ok || !data.success || !data.billing) {
      throw new Error(data.error ?? "Could not load billing");
    }
    setBilling(data.billing);
    setPhone((current) => current || data.billing?.phone || "0712345678");
  }

  useEffect(() => {
    if (sessionStorage.getItem("speedlink-session") !== "1") {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    loadBilling().catch((error: unknown) => {
      setLoadError(error instanceof Error ? error.message : "Could not load billing");
    });
  }, [ready]);

  async function onPay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!billing) return;
    const openInvoice = billing.invoices.find(
      (invoice) => invoice.displayStatus !== "paid",
    );
    if (!openInvoice) return;

    setPayState({ kind: "sending", phone });
    try {
      const response = await fetch("/api/billing/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountNumber: billing.accountNumber,
          invoiceId: openInvoice.id,
          method: "mpesa",
          phone,
        }),
      });
      const data = (await response.json()) as {
        success: boolean;
        message?: string;
        error?: string;
        payment?: { receipt: string };
      };
      if (!response.ok || !data.success) {
        setPayState({
          kind: "error",
          message: data.error ?? "Payment failed",
        });
        return;
      }
      await loadBilling();
      setPayState({
        kind: "success",
        message: data.message ?? "Payment received",
        receipt: data.payment?.receipt ?? "",
      });
    } catch {
      setPayState({
        kind: "error",
        message: "Network error — please try again",
      });
    }
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-slate-400">
        Loading your billing…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <p className="text-amber-300">{loadError}</p>
      </div>
    );
  }

  if (!billing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-slate-400">
        Loading your billing…
      </div>
    );
  }

  const openInvoice = billing.invoices.find(
    (invoice) => invoice.displayStatus !== "paid",
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Billing</p>
      <h1 className="font-display mt-2 text-4xl">Account {billing.accountNumber}</h1>
      <p className="mt-2 text-slate-400">
        {billing.customerName} · {billing.planName} · {billing.planSpeed}
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl">Amount due</h2>
          <p className="mt-3 text-3xl text-cyan-300">
            {formatKes(billing.amountDueKes)}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {billing.amountDueKes > 0 && openInvoice
              ? `Invoice ${openInvoice.id} due ${formatDate(openInvoice.dueDate)}`
              : `You're all paid up. Next invoice on ${formatDate(billing.nextInvoiceOn)}.`}
          </p>
          <p
            className={`mt-4 text-sm ${
              billing.serviceStatus === "active" ? "text-emerald-300" : "text-amber-300"
            }`}
          >
            Service {billing.serviceStatus === "active" ? "active" : "past due"}
          </p>
        </section>

        <section className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl">Pay with M-Pesa</h2>
          {billing.amountDueKes > 0 && openInvoice ? (
            <form onSubmit={onPay} className="mt-4">
              <label className="block text-sm">
                Safaricom number
                <input
                  name="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
                />
              </label>
              <button
                type="submit"
                disabled={payState.kind === "sending"}
                className="mt-6 w-full rounded-full bg-cyan-400 px-5 py-3 font-semibold text-[#071525] disabled:opacity-60"
              >
                {payState.kind === "sending"
                  ? `Sending STK push to ${payState.phone}…`
                  : `Pay ${formatKes(openInvoice.amountKes)}`}
              </button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              No open invoice. Home 100 renews automatically on the 1st.
            </p>
          )}
          {payState.kind === "success" ? (
            <p className="mt-4 text-sm text-emerald-300">{payState.message}</p>
          ) : null}
          {payState.kind === "error" ? (
            <p className="mt-4 text-sm text-amber-300">{payState.message}</p>
          ) : null}
        </section>
      </div>

      <section className="glass mt-8 rounded-3xl p-6">
        <h2 className="font-display text-xl">Invoices</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="pb-3 font-medium">Invoice</th>
                <th className="pb-3 font-medium">Period</th>
                <th className="pb-3 font-medium">Due</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {billing.invoices.map((invoice) => (
                <tr key={invoice.id} className="border-t border-white/10">
                  <td className="py-3">{invoice.id}</td>
                  <td className="py-3 text-slate-300">
                    {formatDate(invoice.periodStart)} – {formatDate(invoice.periodEnd)}
                  </td>
                  <td className="py-3">{formatDate(invoice.dueDate)}</td>
                  <td className="py-3">{formatKes(invoice.amountKes)}</td>
                  <td className={`py-3 capitalize ${statusClass(invoice.displayStatus)}`}>
                    {invoice.displayStatus}
                    {invoice.receipt ? (
                      <span className="block text-xs text-slate-400">
                        {invoice.receipt}
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="glass mt-8 rounded-3xl p-6">
        <h2 className="font-display text-xl">Payments</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {billing.payments.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 last:border-0"
            >
              <span>
                {formatKes(payment.amountKes)} via M-Pesa · {payment.receipt}
              </span>
              <span className="text-slate-400">
                {new Date(payment.paidAt).toLocaleDateString("en-KE", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
