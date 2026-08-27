"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      }),
    });

    const data = (await response.json()) as { success: boolean; error?: string };

    if (!response.ok || !data.success) {
      setError(data.error ?? "Login failed");
      setPending(false);
      return;
    }

    sessionStorage.setItem("speedlink-session", "1");
    router.push("/dashboard");
  }

  return (
    <form onSubmit={onSubmit} className="glass mt-8 rounded-3xl p-8">
      <label className="block text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          defaultValue="customer@speedlink.network"
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </label>
      <label className="mt-4 block text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          defaultValue="speedlink"
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="mt-6 w-full rounded-full bg-cyan-400 px-5 py-3 font-semibold text-[#071525] disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
      {error ? <p className="mt-4 text-sm text-amber-300">{error}</p> : null}
    </form>
  );
}
