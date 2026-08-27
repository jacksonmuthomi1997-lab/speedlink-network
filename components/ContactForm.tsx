"use client";

import { FormEvent, useState } from "react";

type FieldErrors = Partial<Record<"name" | "email" | "message" | "phone", string>>;

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);
    setFieldErrors({});

    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const payload = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      message: String(form.get("message") ?? ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        success: boolean;
        ticketId?: string;
        error?: string;
        details?: FieldErrors;
      };

      if (!response.ok || !data.success) {
        setFieldErrors(data.details ?? {});
        setError(data.error ?? "Could not send the request");
        setStatus("error");
        return;
      }

      setTicketId(data.ticketId ?? null);
      setStatus("done");
      formEl.reset();
    } catch {
      setError("Network error — please try again");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="glass rounded-3xl p-8">
      <label className="block text-sm">
        Name
        <input
          name="name"
          required
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
        {fieldErrors.name ? <span className="text-amber-300">{fieldErrors.name}</span> : null}
      </label>
      <label className="mt-4 block text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
        {fieldErrors.email ? <span className="text-amber-300">{fieldErrors.email}</span> : null}
      </label>
      <label className="mt-4 block text-sm">
        Phone
        <input
          name="phone"
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
      </label>
      <label className="mt-4 block text-sm">
        How can we help?
        <textarea
          name="message"
          required
          minLength={10}
          rows={5}
          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
        />
        {fieldErrors.message ? (
          <span className="text-amber-300">{fieldErrors.message}</span>
        ) : null}
      </label>
      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-6 w-full rounded-full bg-cyan-400 px-5 py-3 font-semibold text-[#071525] disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send request"}
      </button>
      {status === "done" && ticketId ? (
        <p className="mt-4 text-sm text-cyan-300">Request received. Ticket {ticketId}.</p>
      ) : null}
      {error ? <p className="mt-4 text-sm text-amber-300">{error}</p> : null}
    </form>
  );
}
