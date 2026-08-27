import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Customer login",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl">Customer login</h1>
      <p className="mt-3 text-sm text-slate-400">
        Demo account: <code>customer@speedlink.network</code> / <code>speedlink</code>
      </p>
      <LoginForm />
    </div>
  );
}
