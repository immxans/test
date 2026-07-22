import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Chart, isPaidStatus } from "@/lib/types";
import EditorShell from "./EditorShell";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: chart }, { data: sub }] = await Promise.all([
    supabase.from("charts").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("subscriptions")
      .select("plan,status")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!chart) notFound();

  return <EditorShell chart={chart as Chart} isPaid={isPaidStatus(sub)} />;
}
