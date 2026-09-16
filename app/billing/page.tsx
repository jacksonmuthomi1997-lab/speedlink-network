import type { Metadata } from "next";
import { BillingPortal } from "@/components/BillingPortal";

export const metadata: Metadata = {
  title: "Billing",
};

export default function BillingPage() {
  return <BillingPortal />;
}
