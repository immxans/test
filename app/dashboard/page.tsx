import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Chart, isPaidStatus } from "@/lib/types";
import ChartList from "./ChartList";
import AccountMenu from "./AccountMenu";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: charts }, { data: sub }] = await Promise.all([
    supabase
      .from("charts")
      .select("*")
      .order("updated_at", { ascending: false }),
    supabase
      .from("subscriptions")
      .select("plan,status")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const paid = isPaidStatus(sub);

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-black tracking-tight text-blue-600">
            Seatwise
          </Link>
          <div className="flex items-center gap-3">
            {paid ? (
              <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                {sub?.plan === "lifetime" ? "Lifetime" : "Pro"}
              </span>
            ) : (
              <Link
                href="/pricing"
                className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                Upgrade
              </Link>
            )}
            <AccountMenu email={user.email ?? ""} paid={paid} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <ChartList initialCharts={(charts ?? []) as Chart[]} />
      </main>
    </div>
  );
}
