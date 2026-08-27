import type { Metadata } from "next";
import Link from "next/link";
import { formatKes, PLANS } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Plans",
};

export default function PlansPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-display text-4xl">Choose a Speedlink plan</h1>
      <p className="mt-3 max-w-2xl text-slate-300">
        All packages include unlimited data and a Wi-Fi router. Installation is
        free in covered Nairobi estates.
      </p>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {PLANS.map((plan) => (
          <article
            id={plan.id}
            key={plan.id}
            className={`glass scroll-mt-28 rounded-3xl p-8 ${
              plan.highlighted ? "ring-1 ring-cyan-400/70" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl">{plan.name}</h2>
                <p className="text-cyan-300">{plan.speed} · unlimited</p>
              </div>
              <p className="font-display text-2xl">{formatKes(plan.priceKes)}</p>
            </div>
            <p className="mt-4 text-slate-300">{plan.bestFor}</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-200">
              {plan.features.map((feature) => (
                <li key={feature}>• {feature}</li>
              ))}
            </ul>
            <Link
              href="/support"
              className="mt-8 inline-block rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-[#071525]"
            >
              Request this plan
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
