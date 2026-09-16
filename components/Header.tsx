"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/plans", label: "Plans" },
  { href: "/about", label: "Coverage" },
  { href: "/support", label: "Support" },
  { href: "/billing", label: "Billing" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    setSignedIn(sessionStorage.getItem("speedlink-session") === "1");
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#071525]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400 text-[#071525] font-display font-bold">
            SL
          </span>
          <span>
            <span className="block font-display text-sm font-semibold tracking-[0.2em] uppercase">
              Speedlink
            </span>
            <span className="block text-xs text-cyan-200/80">Network</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm ${
                pathname === link.href ? "text-cyan-300" : "text-slate-300 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href={signedIn ? "/dashboard" : "/login"}
            className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-[#071525] hover:bg-cyan-300"
          >
            My account
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-lg border border-white/15 px-3 py-2 text-sm md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          Menu
        </button>
      </div>

      {open ? (
        <div className="border-t border-white/10 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-200"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={signedIn ? "/dashboard" : "/login"}
              className="rounded-full bg-cyan-400 px-4 py-2 text-center text-sm font-semibold text-[#071525]"
              onClick={() => setOpen(false)}
            >
              My account
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
