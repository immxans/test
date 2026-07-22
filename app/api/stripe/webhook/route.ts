import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe, planForPriceId } from "@/lib/stripe";
import { PlanId } from "@/lib/types";

/**
 * Stripe webhook: keeps public.subscriptions in sync.
 * Events to enable in the Stripe dashboard (or `stripe listen`):
 *   - checkout.session.completed        (lifetime purchases + initial sub)
 *   - customer.subscription.updated     (renewals, plan switches, cancellations at period end)
 *   - customer.subscription.deleted     (final cancellation)
 */
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId =
          session.metadata?.supabase_user_id ?? session.client_reference_id;
        if (!userId) break;

        if (session.mode === "payment") {
          // one-time lifetime purchase
          await admin.from("subscriptions").upsert({
            user_id: userId,
            stripe_customer_id: stringId(session.customer),
            plan: "lifetime" satisfies PlanId,
            status: "active",
            current_period_end: null,
            updated_at: new Date().toISOString(),
          });
        } else if (session.mode === "subscription" && session.subscription) {
          const sub = await getStripe().subscriptions.retrieve(
            stringId(session.subscription)!
          );
          await syncSubscription(admin, sub, userId);
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const userId = sub.metadata?.supabase_user_id ?? null;
        await syncSubscription(admin, sub, userId);
        break;
      }

      default:
        break;
    }
  } catch (err) {
    console.error(`webhook handler failed for ${event.type}`, err);
    return NextResponse.json({ error: "Handler failure" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function syncSubscription(
  admin: ReturnType<typeof createAdminClient>,
  sub: Stripe.Subscription,
  userIdHint: string | null
) {
  const customerId = stringId(sub.customer);

  // Resolve the Supabase user: metadata first, then customer lookup
  let userId = userIdHint;
  if (!userId && customerId) {
    const { data } = await admin
      .from("subscriptions")
      .select("user_id, plan")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();
    userId = data?.user_id ?? null;
    // never let a dying subscription clobber a lifetime purchase
    if (data?.plan === "lifetime") return;
  } else if (userId) {
    const { data } = await admin
      .from("subscriptions")
      .select("plan")
      .eq("user_id", userId)
      .maybeSingle();
    if (data?.plan === "lifetime") return;
  }
  if (!userId) {
    console.error("webhook: could not resolve user for subscription", sub.id);
    return;
  }

  const priceId = sub.items.data[0]?.price.id ?? "";
  const plan =
    planForPriceId(priceId) ?? (sub.metadata?.plan as PlanId | undefined) ?? null;

  await admin.from("subscriptions").upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    plan,
    status: sub.status,
    current_period_end: sub.current_period_end
      ? new Date(sub.current_period_end * 1000).toISOString()
      : null,
    updated_at: new Date().toISOString(),
  });
}

function stringId(
  value: string | { id: string } | null | undefined
): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}
