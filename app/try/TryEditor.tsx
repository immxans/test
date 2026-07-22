"use client";

import { useCallback, useEffect, useState } from "react";
import SeatingEditor from "@/components/editor/SeatingEditor";
import { ChartLayout } from "@/lib/types";

const STORAGE_KEY = "seatwise-demo-chart";

interface StoredDemo {
  name: string;
  layout: ChartLayout;
}

export default function TryEditor() {
  const [initial, setInitial] = useState<StoredDemo | null>(null);

  useEffect(() => {
    let stored: StoredDemo | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) as StoredDemo;
    } catch {
      // corrupt local data — start fresh
    }
    setInitial(stored ?? { name: "My classroom", layout: { desks: [] } });
  }, []);

  const save = useCallback(async (name: string, layout: ChartLayout) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, layout }));
  }, []);

  if (!initial) return null;

  return (
    <SeatingEditor
      initialName={initial.name}
      initialLayout={initial.layout}
      onSave={save}
      isPaid={false}
      upgradeHref="/login?mode=signup&next=/pricing"
    />
  );
}
