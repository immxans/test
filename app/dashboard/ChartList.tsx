"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Chart } from "@/lib/types";

export default function ChartList({ initialCharts }: { initialCharts: Chart[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [charts, setCharts] = useState(initialCharts);
  const [busy, setBusy] = useState<string | null>(null);

  const createChart = async () => {
    setBusy("new");
    const { data, error } = await supabase
      .from("charts")
      .insert({
        name: "Untitled chart",
        layout_data: { desks: [] },
        user_id: (await supabase.auth.getUser()).data.user?.id,
      })
      .select()
      .single();
    setBusy(null);
    if (error || !data) {
      alert(error?.message ?? "Could not create chart");
      return;
    }
    router.push(`/editor/${data.id}`);
  };

  const rename = async (chart: Chart) => {
    const name = window.prompt("Rename chart", chart.name);
    if (!name || name === chart.name) return;
    setCharts((cs) => cs.map((c) => (c.id === chart.id ? { ...c, name } : c)));
    const { error } = await supabase.from("charts").update({ name }).eq("id", chart.id);
    if (error) alert(error.message);
  };

  const duplicate = async (chart: Chart) => {
    setBusy(chart.id);
    const { data, error } = await supabase
      .from("charts")
      .insert({
        name: `${chart.name} (copy)`,
        layout_data: chart.layout_data,
        user_id: chart.user_id,
      })
      .select()
      .single();
    setBusy(null);
    if (error || !data) {
      alert(error?.message ?? "Could not duplicate chart");
      return;
    }
    setCharts((cs) => [data as Chart, ...cs]);
  };

  const remove = async (chart: Chart) => {
    if (!window.confirm(`Delete "${chart.name}"? This can't be undone.`)) return;
    setCharts((cs) => cs.filter((c) => c.id !== chart.id));
    const { error } = await supabase.from("charts").delete().eq("id", chart.id);
    if (error) alert(error.message);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your seating charts</h1>
        <button onClick={createChart} disabled={busy === "new"} className="btn-primary disabled:opacity-50">
          {busy === "new" ? "Creating…" : "+ New chart"}
        </button>
      </div>

      {charts.length === 0 ? (
        <div className="mt-16 rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-500">No charts yet.</p>
          <p className="mt-1 text-sm text-gray-400">
            Create your first chart and start from a preset — rows, pairs, pods, or a horseshoe.
          </p>
          <button onClick={createChart} className="btn-primary mt-6">
            Create your first chart
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {charts.map((chart) => {
            const seats = chart.layout_data?.desks?.reduce((n, d) => n + d.seats.length, 0) ?? 0;
            return (
              <li
                key={chart.id}
                className="group rounded-2xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
              >
                <button
                  onClick={() => router.push(`/editor/${chart.id}`)}
                  className="block w-full text-left"
                >
                  <h2 className="truncate font-bold text-gray-900">{chart.name}</h2>
                  <p className="mt-1 text-xs text-gray-400">
                    {chart.layout_data?.desks?.length ?? 0} desks · {seats} seats · updated{" "}
                    {new Date(chart.updated_at).toLocaleDateString()}
                  </p>
                </button>
                <div className="mt-4 flex gap-2 text-xs">
                  <button onClick={() => rename(chart)} className="text-gray-500 hover:text-gray-900">
                    Rename
                  </button>
                  <span className="text-gray-300">·</span>
                  <button
                    onClick={() => duplicate(chart)}
                    disabled={busy === chart.id}
                    className="text-gray-500 hover:text-gray-900 disabled:opacity-50"
                  >
                    {busy === chart.id ? "Copying…" : "Duplicate"}
                  </button>
                  <span className="text-gray-300">·</span>
                  <button onClick={() => remove(chart)} className="text-red-400 hover:text-red-600">
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
