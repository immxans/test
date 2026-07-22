"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CANVAS_H,
  CANVAS_W,
  ChartLayout,
  Desk,
  GRID,
  deskSize,
  newDesk,
} from "@/lib/types";
import { PRESETS, PresetId, buildPreset } from "@/lib/presets";
import { downloadPng, printPng, renderChartPng } from "@/lib/export";
import DeskItem from "./DeskItem";
import ScreenshotGuard from "./ScreenshotGuard";

export type SaveState = "saved" | "saving" | "unsaved" | "error";

interface Props {
  initialName: string;
  initialLayout: ChartLayout;
  /** Persist the chart. Called debounced after every change. */
  onSave: (name: string, layout: ChartLayout) => Promise<void>;
  /** Paid users get clean export/print; free users get the deterrents. */
  isPaid: boolean;
  /** Where the "upgrade" CTA should send the user. */
  upgradeHref: string;
}

export default function SeatingEditor({
  initialName,
  initialLayout,
  onSave,
  isPaid,
  upgradeHref,
}: Props) {
  const [name, setName] = useState(initialName);
  const [desks, setDesks] = useState<Desk[]>(initialLayout.desks);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ deskId: string; seat: number } | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [showUpgrade, setShowUpgrade] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // ---- debounced autosave -------------------------------------------------
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ name, desks });
  latest.current = { name, desks };

  const scheduleSave = useCallback(() => {
    setSaveState("unsaved");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaveState("saving");
      try {
        await onSave(latest.current.name, { desks: latest.current.desks });
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 700);
  }, [onSave]);

  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
  }, []);

  const updateDesks = useCallback(
    (updater: (prev: Desk[]) => Desk[]) => {
      setDesks(updater);
      scheduleSave();
    },
    [scheduleSave]
  );

  // ---- desk operations ----------------------------------------------------
  const addDesk = (kind: "desk" | "table") => {
    const { w, h } = deskSize(kind);
    // find a free-ish spot near the top-left
    let x = 40;
    let y = 40;
    const taken = (px: number, py: number) =>
      desks.some((d) => Math.abs(d.x - px) < w && Math.abs(d.y - py) < h);
    while (taken(x, y) && y < CANVAS_H - h) {
      x += GRID * 2;
      if (x > CANVAS_W - w - 40) {
        x = 40;
        y += GRID * 2;
      }
    }
    const d = newDesk(kind, x, y);
    updateDesks((prev) => [...prev, d]);
    setSelectedId(d.id);
  };

  const removeSelected = useCallback(() => {
    if (!selectedId) return;
    updateDesks((prev) => prev.filter((d) => d.id !== selectedId));
    setSelectedId(null);
    setEditing(null);
  }, [selectedId, updateDesks]);

  const moveDesk = useCallback(
    (id: string, x: number, y: number) => {
      updateDesks((prev) => prev.map((d) => (d.id === id ? { ...d, x, y } : d)));
    },
    [updateDesks]
  );

  const setSeatName = useCallback(
    (deskId: string, seat: number, value: string) => {
      updateDesks((prev) =>
        prev.map((d) =>
          d.id === deskId
            ? { ...d, seats: d.seats.map((s, i) => (i === seat ? value : s)) }
            : d
        )
      );
    },
    [updateDesks]
  );

  const applyPreset = (id: PresetId) => {
    if (
      desks.length > 0 &&
      !window.confirm("Replace the current desks with this layout? Student names will be cleared.")
    ) {
      return;
    }
    updateDesks(() => buildPreset(id));
    setSelectedId(null);
    setEditing(null);
  };

  const clearAll = () => {
    if (desks.length === 0) return;
    if (!window.confirm("Remove all desks from this chart?")) return;
    updateDesks(() => []);
    setSelectedId(null);
    setEditing(null);
  };

  // delete key removes the selected desk (unless typing in an input)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Delete" && e.key !== "Backspace") return;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
      if (editing) return;
      e.preventDefault();
      removeSelected();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing, removeSelected]);

  // ---- export -------------------------------------------------------------
  const handleExport = (mode: "png" | "print") => {
    if (!isPaid) {
      setShowUpgrade(true);
      return;
    }
    const dataUrl = renderChartPng({ desks }, name);
    if (mode === "png") {
      downloadPng(dataUrl, `${name.trim() || "seating-chart"}.png`);
    } else {
      printPng(dataUrl, name);
    }
  };

  const seatTotal = desks.reduce((n, d) => n + d.seats.length, 0);

  return (
    <div className="flex h-full flex-col">
      <ScreenshotGuard enabled={!isPaid} />

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-white px-4 py-2">
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            scheduleSave();
          }}
          placeholder="Chart name"
          className="w-56 rounded-md border border-transparent px-2 py-1.5 text-sm font-semibold text-gray-900 hover:border-gray-300 focus:border-blue-500 focus:outline-none"
        />
        <span className="text-xs text-gray-400">
          {saveState === "saved" && "Saved"}
          {saveState === "saving" && "Saving…"}
          {saveState === "unsaved" && "Unsaved changes"}
          {saveState === "error" && <span className="text-red-500">Save failed — retrying on next change</span>}
        </span>

        <div className="mx-2 h-6 w-px bg-gray-200" />

        <button onClick={() => addDesk("desk")} className="btn-secondary">
          + Desk
        </button>
        <button onClick={() => addDesk("table")} className="btn-secondary">
          + Group table
        </button>
        <button
          onClick={removeSelected}
          disabled={!selectedId}
          className="btn-secondary disabled:opacity-40"
        >
          Remove
        </button>

        <div className="mx-2 h-6 w-px bg-gray-200" />

        <label className="text-xs font-medium text-gray-500">Preset:</label>
        <select
          className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          value=""
          onChange={(e) => {
            if (e.target.value) applyPreset(e.target.value as PresetId);
          }}
        >
          <option value="" disabled>
            Choose…
          </option>
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id} title={p.description}>
              {p.label}
            </option>
          ))}
        </select>
        <button onClick={clearAll} className="btn-secondary">
          Clear
        </button>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-gray-400 sm:inline">
            {desks.length} {desks.length === 1 ? "desk" : "desks"} · {seatTotal} seats
          </span>
          <button onClick={() => handleExport("png")} className="btn-secondary">
            {isPaid ? "Export PNG" : "🔒 Export PNG"}
          </button>
          <button onClick={() => handleExport("print")} className="btn-primary">
            {isPaid ? "Print / PDF" : "🔒 Print / PDF"}
          </button>
        </div>
      </div>

      {/* canvas */}
      <div className="flex-1 overflow-auto bg-gray-100 p-6">
        <div
          ref={canvasRef}
          data-seating-canvas
          className="relative mx-auto rounded-xl border border-gray-300 bg-white shadow-sm"
          style={{
            width: CANVAS_W,
            height: CANVAS_H,
            backgroundImage:
              "radial-gradient(circle, #e5e7eb 1px, transparent 1px)",
            backgroundSize: `${GRID}px ${GRID}px`,
          }}
          onPointerDown={(e) => {
            if (e.target === canvasRef.current) {
              setSelectedId(null);
              setEditing(null);
            }
          }}
        >
          <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold tracking-wider text-gray-400">
            FRONT OF CLASSROOM
          </div>

          {!isPaid && (
            <div className="pointer-events-none absolute bottom-2 right-3 select-none text-[11px] font-medium text-gray-300">
              Made with Seatwise — upgrade to export
            </div>
          )}

          {desks.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <p className="max-w-sm text-center text-sm text-gray-400">
                Add desks with the buttons above, or start from a preset layout.
                Click any desk to type a student&apos;s name.
              </p>
            </div>
          )}

          {desks.map((desk) => (
            <DeskItem
              key={desk.id}
              desk={desk}
              selected={selectedId === desk.id}
              editingSeat={editing?.deskId === desk.id ? editing.seat : null}
              canvasRef={canvasRef}
              onSelect={() => setSelectedId(desk.id)}
              onMove={moveDesk}
              onEditSeat={(seat) => {
                setSelectedId(desk.id);
                setEditing({ deskId: desk.id, seat });
              }}
              onSeatChange={(seat, value) => setSeatName(desk.id, seat, value)}
              onEditDone={() => setEditing(null)}
            />
          ))}
        </div>
      </div>

      {/* upgrade modal */}
      {showUpgrade && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowUpgrade(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-900">
              Exporting is a paid feature
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Your charts are saved and always editable for free. Upgrade to
              download a clean, watermark-free PNG or print your chart as a PDF
              — one-time or subscription, your choice.
            </p>
            <div className="mt-5 flex gap-3">
              <a href={upgradeHref} className="btn-primary flex-1 text-center">
                See plans
              </a>
              <button
                onClick={() => setShowUpgrade(false)}
                className="btn-secondary flex-1"
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
