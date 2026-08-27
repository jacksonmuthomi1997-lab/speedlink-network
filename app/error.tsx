"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm uppercase tracking-[0.25em] text-amber-300">Something broke</p>
      <h1 className="font-display mt-3 text-4xl">We could not render this page</h1>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full bg-cyan-400 px-6 py-3 font-semibold text-[#071525]"
      >
        Try again
      </button>
    </div>
  );
}
