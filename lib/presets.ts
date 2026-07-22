import {
  CANVAS_W,
  DESK_H,
  DESK_W,
  Desk,
  TABLE_H,
  TABLE_W,
  newDesk,
} from "./types";

export type PresetId = "rows" | "pairs" | "groups" | "ushape";

export const PRESETS: { id: PresetId; label: string; description: string }[] = [
  { id: "rows", label: "Rows", description: "Classic rows facing the front" },
  { id: "pairs", label: "Pairs", description: "Desks in side-by-side pairs" },
  { id: "groups", label: "Groups of 4", description: "Pods of four at group tables" },
  { id: "ushape", label: "U-shape", description: "Horseshoe facing the front" },
];

export function buildPreset(id: PresetId): Desk[] {
  switch (id) {
    case "rows":
      return rows();
    case "pairs":
      return pairs();
    case "groups":
      return groups();
    case "ushape":
      return ushape();
  }
}

function rows(): Desk[] {
  const desks: Desk[] = [];
  const cols = 6;
  const rowsN = 4;
  const gapX = 60;
  const gapY = 80;
  const totalW = cols * DESK_W + (cols - 1) * gapX;
  const startX = Math.round((CANVAS_W - totalW) / 2 / 20) * 20;
  const startY = 120;
  for (let r = 0; r < rowsN; r++) {
    for (let c = 0; c < cols; c++) {
      desks.push(newDesk("desk", startX + c * (DESK_W + gapX), startY + r * (DESK_H + gapY)));
    }
  }
  return desks;
}

function pairs(): Desk[] {
  const desks: Desk[] = [];
  const pairCols = 3;
  const rowsN = 4;
  const pairGap = 0; // desks in a pair touch
  const gapX = 100; // gap between pairs
  const gapY = 80;
  const pairW = DESK_W * 2 + pairGap;
  const totalW = pairCols * pairW + (pairCols - 1) * gapX;
  const startX = Math.round((CANVAS_W - totalW) / 2 / 20) * 20;
  const startY = 120;
  for (let r = 0; r < rowsN; r++) {
    for (let c = 0; c < pairCols; c++) {
      const x = startX + c * (pairW + gapX);
      const y = startY + r * (DESK_H + gapY);
      desks.push(newDesk("desk", x, y));
      desks.push(newDesk("desk", x + DESK_W + pairGap, y));
    }
  }
  return desks;
}

function groups(): Desk[] {
  const desks: Desk[] = [];
  const cols = 3;
  const rowsN = 2;
  const gapX = 140;
  const gapY = 120;
  const totalW = cols * TABLE_W + (cols - 1) * gapX;
  const startX = Math.round((CANVAS_W - totalW) / 2 / 20) * 20;
  const startY = 140;
  for (let r = 0; r < rowsN; r++) {
    for (let c = 0; c < cols; c++) {
      desks.push(newDesk("table", startX + c * (TABLE_W + gapX), startY + r * (TABLE_H + gapY)));
    }
  }
  return desks;
}

function ushape(): Desk[] {
  const desks: Desk[] = [];
  const bottomY = 560;
  const bottomCount = 7;
  const gapX = 40;
  const totalW = bottomCount * DESK_W + (bottomCount - 1) * gapX;
  const startX = Math.round((CANVAS_W - totalW) / 2 / 20) * 20;
  // bottom of the U
  for (let c = 0; c < bottomCount; c++) {
    desks.push(newDesk("desk", startX + c * (DESK_W + gapX), bottomY));
  }
  // sides of the U (columns going up from the bottom row)
  const sideCount = 4;
  const gapY = 40;
  for (let r = 1; r <= sideCount; r++) {
    const y = bottomY - r * (DESK_H + gapY);
    desks.push(newDesk("desk", startX, y));
    desks.push(newDesk("desk", startX + totalW - DESK_W, y));
  }
  return desks;
}
