"use client";

import Link from "next/link";
import { useCallback } from "react";
import SeatingEditor from "@/components/editor/SeatingEditor";
import { createClient } from "@/lib/supabase/client";
import { Chart, ChartLayout } from "@/lib/types";

export default function EditorShell({
  chart,
  isPaid,
}: {
  chart: Chart;
  isPaid: boolean;
}) {
  const save = useCallback(
    async (name: string, layout: ChartLayout) => {
      const supabase = createClient();
      const { error } = await supabase
        .from("charts")
        .update({ name, layout_data: layout })
        .eq("id", chart.id);
      if (error) throw error;
    },
    [chart.id]
  );

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          ← My charts
        </Link>
        <span className="text-sm font-black text-blue-600">Seatwise</span>
        {!isPaid && (
          <Link
            href="/pricing"
            className="ml-auto rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            Upgrade to export
          </Link>
        )}
      </div>
      <div className="min-h-0 flex-1">
        <SeatingEditor
          initialName={chart.name}
          initialLayout={chart.layout_data ?? { desks: [] }}
          onSave={save}
          isPaid={isPaid}
          upgradeHref="/pricing"
        />
      </div>
    </div>
  );
}
