export type Plan = {
  id: string;
  name: string;
  speed: string;
  priceKes: number;
  durationDays: number;
  bestFor: string;
  features: string[];
  highlighted?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "home-50",
    name: "Home 50",
    speed: "50 Mbps",
    priceKes: 2499,
    durationDays: 30,
    bestFor: "Browsing, school, and light streaming",
    features: ["Unlimited data", "Wi-Fi router included", "Email support"],
  },
  {
    id: "home-100",
    name: "Home 100",
    speed: "100 Mbps",
    priceKes: 3499,
    durationDays: 30,
    bestFor: "Families streaming and working from home",
    features: [
      "Unlimited data",
      "Dual-band Wi-Fi 6 router",
      "Priority support",
      "Free installation",
    ],
    highlighted: true,
  },
  {
    id: "pro-200",
    name: "Pro 200",
    speed: "200 Mbps",
    priceKes: 5499,
    durationDays: 30,
    bestFor: "Creators, gamers, and small offices",
    features: [
      "Unlimited data",
      "Static IP option",
      "Mesh Wi-Fi add-on",
      "4-hour SLA",
    ],
  },
  {
    id: "business-500",
    name: "Business 500",
    speed: "500 Mbps",
    priceKes: 9999,
    durationDays: 30,
    bestFor: "Shops, clinics, and growing teams",
    features: [
      "Unlimited data",
      "Static IP included",
      "Dedicated account manager",
      "99.9% uptime target",
    ],
  },
];

export function getPlan(id: string): Plan | undefined {
  return PLANS.find((plan) => plan.id === id);
}

export function formatKes(amount: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}
