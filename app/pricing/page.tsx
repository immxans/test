import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isPaidStatus } from "@/lib/types";
import PlanButton from "./PlanButton";

export const metadata = { title: "Pricing — Seatwise" };

const PLANS = [
  {
    id: "monthly" as const,
    name: "Monthly",
    price: "$4",
    cadence: "/month",
    blurb: "Great for trying it out for a semester.",
  },
  {
    id: "yearly" as const,
    name: "Yearly",
    price: "$29",
    cadence: "/year",
    blurb: "Two months free vs. monthly.",
    highlight: true,
  },
  {
    id: "lifetime" as const,
    name: "Lifetime",
    price: "$59",
    cadence: "once",
    blurb: "Pay once, export forever.",
  },
];

export default async function PricingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let paid = false;
  if (user) {
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("plan,status")
      .eq("user_id", user.id)
      .maybeSingle();
    paid = isPaidStatus(sub);
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-xl font-black tracking-tight text-blue-600">
          Seatwise
        </Link>
        <Link
          href={user ? "/dashboard" : "/login"}
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          {user ? "My charts" : "Log in"}
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12 text-center">
        <h1 className="text-4xl font-black tracking-tight">Simple pricing</h1>
        <p className="mx-auto mt-4 max-w-lg text-gray-600">
          Building and saving unlimited charts is free. Paid plans unlock clean
          PNG export and print-ready PDFs.
        </p>

        {paid && (
          <p className="mx-auto mt-6 max-w-md rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            You&apos;re on a paid plan — exporting is unlocked. Manage billing from
            your dashboard.
          </p>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border bg-white p-6 text-left ${
                plan.highlight
                  ? "border-blue-500 shadow-lg ring-1 ring-blue-500"
                  : "border-gray-200"
              }`}
            >
              {plan.highlight && (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                  Most popular
                </span>
              )}
              <h2 className="mt-2 font-bold">{plan.name}</h2>
              <p className="mt-2">
                <span className="text-3xl font-black">{plan.price}</span>{" "}
                <span className="text-sm text-gray-400">{plan.cadence}</span>
              </p>
              <p className="mt-2 min-h-10 text-sm text-gray-600">{plan.blurb}</p>
              <PlanButton plan={plan.id} loggedIn={!!user} disabled={paid} />
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs text-gray-400">
          Subscriptions can be cancelled anytime from the billing portal. Prices
          are configured in Stripe — the numbers above are placeholders until you
          set your real prices.
        </p>
      </main>
    </div>
  );
}
