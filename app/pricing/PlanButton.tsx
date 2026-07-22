"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PlanId } from "@/lib/types";

export default function PlanButton({
  plan,
  loggedIn,
  disabled,
}: {
  plan: PlanId;
  loggedIn: boolean;
  disabled: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const checkout = async () => {
    if (!loggedIn) {
      router.push(`/login?next=/pricing`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const json = await res.json();
      if (json.url) window.location.href = json.url;
      else alert(json.error ?? "Could not start checkout.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={checkout}
      disabled={busy || disabled}
      className="btn-primary mt-4 w-full py-2 disabled:opacity-50"
    >
      {disabled ? "Already unlocked" : busy ? "Redirecting…" : "Choose plan"}
    </button>
  );
}
