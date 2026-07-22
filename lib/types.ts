export type DeskKind = "desk" | "table";

export interface Desk {
  id: string;
  kind: DeskKind;
  x: number;
  y: number;
  /** Student name per seat. A single desk has 1 seat, a group table has 4. */
  seats: string[];
}

export interface ChartLayout {
  desks: Desk[];
}

export interface Chart {
  id: string;
  user_id: string;
  name: string;
  layout_data: ChartLayout;
  created_at: string;
  updated_at: string;
}

export type PlanId = "monthly" | "yearly" | "lifetime";

export interface Subscription {
  user_id: string;
  stripe_customer_id: string | null;
  plan: PlanId | null;
  status: string | null;
  current_period_end: string | null;
}

/** Canvas dimensions shared by the editor, presets, and export renderer. */
export const CANVAS_W = 1160;
export const CANVAS_H = 720;
export const GRID = 20;

export const DESK_W = 80;
export const DESK_H = 56;
export const TABLE_W = 168;
export const TABLE_H = 116;

export function deskSize(kind: DeskKind): { w: number; h: number } {
  return kind === "desk" ? { w: DESK_W, h: DESK_H } : { w: TABLE_W, h: TABLE_H };
}

export function seatCount(kind: DeskKind): number {
  return kind === "desk" ? 1 : 4;
}

export function newDesk(kind: DeskKind, x: number, y: number): Desk {
  return {
    id: crypto.randomUUID(),
    kind,
    x,
    y,
    seats: Array(seatCount(kind)).fill(""),
  };
}

export function isPaidStatus(sub: Pick<Subscription, "plan" | "status"> | null): boolean {
  if (!sub || !sub.plan) return false;
  return sub.status === "active" || sub.status === "trialing";
}
