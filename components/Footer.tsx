import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 mt-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="font-display font-semibold">Speedlink Network</p>
          <p className="mt-3 text-sm text-slate-400">
            Fiber and wireless internet for Nairobi homes, shops, and offices.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Service</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-400">
            <Link href="/plans">Plans</Link>
            <Link href="/about">Coverage</Link>
            <Link href="/support">Support</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Account</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-400">
            <Link href="/login">Customer login</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/billing">Billing</Link>
            <a href="mailto:support@speedlink.network">support@speedlink.network</a>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Visit</p>
          <p className="mt-3 text-sm text-slate-400">
            Kayole Junction, Nairobi
            <br />
            +254 768 389 645
          </p>
        </div>
      </div>
      <p className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Speedlink Network. All rights reserved.
      </p>
    </footer>
  );
}
