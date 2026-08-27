import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">404</p>
      <h1 className="font-display mt-3 text-4xl">This page is not on the network</h1>
      <p className="mt-4 text-slate-400">
        The address you opened does not exist. That is a 404, not a server crash.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-cyan-400 px-6 py-3 font-semibold text-[#071525]"
      >
        Back home
      </Link>
    </div>
  );
}
