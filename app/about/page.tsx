import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coverage",
};

const estates = [
  "Kayole Junction",
  "Umoja",
  "Donholm",
  "Buruburu",
  "Pipeline",
  "Fedha",
  "Nyayo Estate",
  "Imara Daima",
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="font-display text-4xl">Coverage & the network</h1>
      <p className="mt-4 max-w-2xl text-slate-300">
        Speedlink Network is a Nairobi access provider. We light fiber where
        the ducts already exist and fill gaps with licensed wireless links so
        estates are not left waiting on a backbone build.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {estates.map((estate) => (
          <div key={estate} className="glass rounded-2xl px-5 py-6">
            <p className="font-medium">{estate}</p>
            <p className="mt-1 text-sm text-cyan-300">Service available</p>
          </div>
        ))}
      </div>
      <p className="mt-10 max-w-2xl text-sm text-slate-400">
        Not on the list? Request coverage from the support page. We expand by
        demand, not by waiting for a national rollout calendar.
      </p>
    </div>
  );
}
