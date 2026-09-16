"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DEMO_CUSTOMER } from "@/lib/auth";
import type { BillingSnapshot } from "@/lib/billing";
import { formatKes, getPlan } from "@/lib/plans";

function formatIsoDate(iso: string) {
  return new Date(`${iso}T00:00:00.000Z`).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [billing, setBilling] = useState<BillingSnapshot | null>(null);
  const plan = getPlan(DEMO_CUSTOMER.planId);

  useEffect(() => {
    if (sessionStorage.getItem("speedlink-session") !== "1") {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    fetch("/api/billing")
      .then(async (response) => {
        const data = (await response.json()) as {
          success: boolean;
          billing?: BillingSnapshot;
        };
        if (response.ok && data.billing) setBilling(data.billing);
      })
      .catch(() => {
        setBilling(null);
      });
  }, [ready]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-slate-400">Loading your account…</div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Customer portal</p>
      <h1 className="font-display mt-2 text-4xl">Hello, {DEMO_CUSTOMER.name.split(" ")[0]}</h1>
      <p className="mt-2 text-slate-400">Account {DEMO_CUSTOMER.accountNumber}</p>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl">Current plan</h2>
          <p className="mt-3 text-2xl text-cyan-300">{plan?.name}</p>
          <p className="text-slate-300">{plan?.speed} · {plan ? formatKes(plan.priceKes) : null}/mo</p>
          <p className="mt-4 text-sm text-slate-400">{DEMO_CUSTOMER.address}</p>
        </section>
        <section className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl">Billing</h2>
          <p className="mt-3 text-2xl text-cyan-300">
            {billing ? formatKes(billing.amountDueKes) : "…"}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {billing
              ? billing.amountDueKes > 0
                ? "Open invoice on Home 100"
                : `All paid up · next invoice ${formatIsoDate(billing.nextInvoiceOn)}`
              : "Checking your account…"}
          </p>
          <Link href="/billing" className="mt-6 inline-block text-sm text-cyan-300">
            {billing && billing.amountDueKes > 0 ? "Pay now →" : "View billing →"}
          </Link>
        </section>
        <section className="glass rounded-3xl p-6">
          <h2 className="font-display text-xl">Service health</h2>
          <p className="mt-3 text-emerald-300">Online</p>
          <p className="mt-2 text-sm text-slate-400">
            Last 24 hours: 0 outages reported on your street cabinet.
          </p>
          <Link href="/support" className="mt-6 inline-block text-sm text-cyan-300">
            Open a ticket →
          </Link>
        </section>
      </div>
    </div>
  );
}
