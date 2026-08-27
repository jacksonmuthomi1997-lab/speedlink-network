import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Support",
};

export default function SupportPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-2">
      <div>
        <h1 className="font-display text-4xl">We answer. Then we show up.</h1>
        <p className="mt-4 text-slate-300">
          Outage, upgrade, or a new install — send a request and a Speedlink
          advisor will follow up. You can also call the local desk in Kayole.
        </p>
        <div className="mt-8 space-y-4 text-sm text-slate-300">
          <p>
            <span className="text-slate-500">Phone</span>
            <br />
            +254 768 389 645
          </p>
          <p>
            <span className="text-slate-500">Email</span>
            <br />
            support@speedlink.network
          </p>
          <p>
            <span className="text-slate-500">Hours</span>
            <br />
            Daily 7:00 – 22:00 EAT
          </p>
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
