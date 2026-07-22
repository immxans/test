"use client";

import { RefObject, useRef } from "react";
import { CANVAS_H, CANVAS_W, Desk, GRID, deskSize } from "@/lib/types";

interface Props {
  desk: Desk;
  selected: boolean;
  /** Seat index currently being edited on this desk, or null. */
  editingSeat: number | null;
  canvasRef: RefObject<HTMLDivElement | null>;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
  onEditSeat: (seat: number) => void;
  onSeatChange: (seat: number, value: string) => void;
  onEditDone: () => void;
}

export default function DeskItem({
  desk,
  selected,
  editingSeat,
  onSelect,
  onMove,
  onEditSeat,
  onSeatChange,
  onEditDone,
}: Props) {
  const { w, h } = deskSize(desk.kind);
  const movedRef = useRef(false);

  const onPointerDown = (e: React.PointerEvent) => {
    // don't start a drag from the name input
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    e.preventDefault();
    onSelect();
    movedRef.current = false;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = desk.x;
    const origY = desk.y;

    const onPointerMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!movedRef.current && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      movedRef.current = true;
      const x = clamp(Math.round((origX + dx) / GRID) * GRID, 0, CANVAS_W - w);
      const y = clamp(Math.round((origY + dy) / GRID) * GRID, 0, CANVAS_H - h);
      if (x !== desk.x || y !== desk.y) onMove(desk.id, x, y);
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const seatClick = (seat: number) => {
    if (movedRef.current) return; // this was a drag, not a click
    onEditSeat(seat);
  };

  const seatEl = (seat: number, className: string) => {
    const value = desk.seats[seat] ?? "";
    if (editingSeat === seat) {
      return (
        <input
          key={seat}
          autoFocus
          defaultValue={value}
          placeholder="Name"
          onFocus={(e) => e.target.select()}
          onChange={(e) => onSeatChange(seat, e.target.value)}
          onBlur={onEditDone}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") {
              (e.target as HTMLInputElement).blur();
            }
          }}
          className={`${className} w-full border-none bg-transparent text-center text-xs font-semibold text-gray-900 outline-none placeholder:font-normal placeholder:text-gray-400`}
        />
      );
    }
    return (
      <button
        key={seat}
        onClick={() => seatClick(seat)}
        className={`${className} truncate px-1 text-xs font-semibold ${
          value ? "text-gray-900" : "text-gray-300"
        }`}
        title={value || "Click to add a name"}
      >
        {value || "+ name"}
      </button>
    );
  };

  return (
    <div
      onPointerDown={onPointerDown}
      className={`absolute cursor-grab touch-none select-none rounded-lg border-2 shadow-sm transition-shadow active:cursor-grabbing ${
        desk.kind === "desk"
          ? "border-blue-300 bg-blue-50"
          : "border-green-300 bg-green-50"
      } ${selected ? "ring-2 ring-blue-500 ring-offset-2" : "hover:shadow-md"}`}
      style={{ left: desk.x, top: desk.y, width: w, height: h }}
    >
      {desk.kind === "desk" ? (
        <div className="flex h-full items-center justify-center">
          {seatEl(0, "")}
        </div>
      ) : (
        <div className="grid h-full grid-cols-2 grid-rows-2">
          {[0, 1, 2, 3].map((i) =>
            seatEl(
              i,
              `flex items-center justify-center ${i < 2 ? "border-b" : ""} ${
                i % 2 === 0 ? "border-r" : ""
              } border-green-200`
            )
          )}
        </div>
      )}
    </div>
  );
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}
