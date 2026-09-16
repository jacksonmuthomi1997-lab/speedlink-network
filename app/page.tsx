import Link from "next/link";
import { formatKes, PLANS } from "@/lib/plans";

const stats = [
  { value: "99.9%", label: "uptime target" },
  { value: "4 hr", label: "pro support SLA" },
  { value: "Same day", label: "install in covered estates" },
];

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 md:pt-24">
        <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">Nairobi fiber & wireless</p>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
          Internet that stays up when the rest of the block goes dark.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-300">
          Speedlink Network delivers unlimited home fiber and business links with
          local support — no surprise caps, no overnight dropouts.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/plans"
            className="rounded-full bg-cyan-400 px-6 py-3 font-semibold text-[#071525]"
          >
            See plans
          </Link>
          <Link
            href="/support"
            className="rounded-full border border-white/20 px-6 py-3 font-semibold text-white"
          >
            Talk to support
          </Link>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-5">
              <p className="font-display text-2xl text-cyan-300">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl">Simple monthly plans</h2>
            <p className="mt-2 text-slate-400">Unlimited data. Cancel with 30 days notice.</p>
          </div>
          <Link href="/plans" className="hidden text-sm text-cyan-300 md:inline">
            Compare all plans →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`glass rounded-2xl p-6 ${plan.highlighted ? "ring-1 ring-cyan-400/60" : ""}`}
            >
              {plan.highlighted ? (
                <p className="mb-3 text-xs uppercase tracking-widest text-amber-300">Most popular</p>
              ) : null}
              <h3 className="font-display text-xl">{plan.name}</h3>
              <p className="mt-1 text-cyan-300">{plan.speed}</p>
              <p className="mt-4 font-display text-3xl">{formatKes(plan.priceKes)}</p>
              <p className="text-sm text-slate-400">/ month</p>
              <p className="mt-4 text-sm text-slate-300">{plan.bestFor}</p>
              <Link
                href={`/plans#${plan.id}`}
                className="mt-6 inline-block text-sm font-semibold text-cyan-300"
              >
                Plan details
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
