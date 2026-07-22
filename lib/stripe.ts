import Stripe from "stripe";
import type { PlanId } from "./types";

let stripe: Stripe | null = null;

/** Lazily construct the Stripe client so builds don't require env vars. */
export function getStripe(): Stripe {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return stripe;
}

export const PLAN_PRICE_ENV: Record<PlanId, string> = {
  monthly: "STRIPE_PRICE_MONTHLY",
  yearly: "STRIPE_PRICE_YEARLY",
  lifetime: "STRIPE_PRICE_LIFETIME",
};

export function priceIdForPlan(plan: PlanId): string {
  const priceId = process.env[PLAN_PRICE_ENV[plan]];
  if (!priceId) {
    throw new Error(`Missing env var ${PLAN_PRICE_ENV[plan]}`);
  }
  return priceId;
}

export function planForPriceId(priceId: string): PlanId | null {
  for (const plan of Object.keys(PLAN_PRICE_ENV) as PlanId[]) {
    if (process.env[PLAN_PRICE_ENV[plan]] === priceId) return plan;
  }
  return null;
}

export function appUrl(path = ""): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}${path}`;
}
