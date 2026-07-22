"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AccountMenu({ email, paid }: { email: string; paid: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  };

  const openPortal = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const json = await res.json();
      if (json.url) window.location.href = json.url;
      else alert(json.error ?? "Could not open the billing portal.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white"
        title={email}
      >
        {email.charAt(0).toUpperCase()}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
            <p className="truncate px-4 py-2 text-xs text-gray-400">{email}</p>
            {paid && (
              <button
                onClick={openPortal}
                disabled={busy}
                className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                {busy ? "Opening…" : "Manage billing"}
              </button>
            )}
            <button
              onClick={signOut}
              className="block w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
            >
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
