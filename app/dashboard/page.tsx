"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DEMO_CUSTOMER } from "@/lib/auth";
import { formatKes, getPlan } from "@/lib/plans";

export default function DashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const plan = getPlan(DEMO_CUSTOMER.planId);

  useEffect(() => {
    if (sessionStorage.getItem("speedlink-session") !== "1") {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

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
