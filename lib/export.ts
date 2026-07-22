import { CANVAS_H, CANVAS_W, ChartLayout, deskSize } from "./types";

/**
 * Render a chart layout to a PNG data URL using an offscreen canvas.
 * Drawn at 2x for crisp print output.
 */
export function renderChartPng(layout: ChartLayout, title: string): string {
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W * scale;
  canvas.height = (CANVAS_H + 60) * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  // background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H + 60);

  // title + front-of-class marker
  ctx.fillStyle = "#111827";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText(title || "Seating chart", 24, 36);
  ctx.fillStyle = "#6b7280";
  ctx.font = "500 13px system-ui, sans-serif";
  const frontLabel = "FRONT OF CLASSROOM";
  const fw = ctx.measureText(frontLabel).width;
  ctx.fillText(frontLabel, (CANVAS_W - fw) / 2, 58);
  ctx.strokeStyle = "#d1d5db";
  ctx.beginPath();
  ctx.moveTo(24, 66);
  ctx.lineTo(CANVAS_W - 24, 66);
  ctx.stroke();

  const offsetY = 60;
  for (const desk of layout.desks) {
    const { w, h } = deskSize(desk.kind);
    const x = desk.x;
    const y = desk.y + offsetY;

    // desk body
    ctx.fillStyle = desk.kind === "desk" ? "#eff6ff" : "#f0fdf4";
    ctx.strokeStyle = desk.kind === "desk" ? "#93c5fd" : "#86efac";
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#111827";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (desk.kind === "desk") {
      ctx.font = "600 13px system-ui, sans-serif";
      drawName(ctx, desk.seats[0] ?? "", x + w / 2, y + h / 2, w - 10);
    } else {
      // 2x2 seat grid
      ctx.font = "600 12px system-ui, sans-serif";
      const cw = w / 2;
      const ch = h / 2;
      // seat dividers
      ctx.strokeStyle = "#d1fae5";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + cw, y + 4);
      ctx.lineTo(x + cw, y + h - 4);
      ctx.moveTo(x + 4, y + ch);
      ctx.lineTo(x + w - 4, y + ch);
      ctx.stroke();
      ctx.fillStyle = "#111827";
      for (let i = 0; i < 4; i++) {
        const sx = x + (i % 2) * cw + cw / 2;
        const sy = y + Math.floor(i / 2) * ch + ch / 2;
        drawName(ctx, desk.seats[i] ?? "", sx, sy, cw - 8);
      }
    }
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }

  return canvas.toDataURL("image/png");
}

function drawName(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  cy: number,
  maxWidth: number
) {
  if (!name) {
    ctx.save();
    ctx.fillStyle = "#9ca3af";
    ctx.fillText("—", cx, cy);
    ctx.restore();
    return;
  }
  let text = name;
  while (text.length > 1 && ctx.measureText(text).width > maxWidth) {
    text = text.slice(0, -1);
  }
  if (text !== name) text = text.slice(0, -1) + "…";
  ctx.fillText(text, cx, cy);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function downloadPng(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

/** Open a print dialog containing just the chart image (browser can save as PDF). */
export function printPng(dataUrl: string, title: string) {
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(
    `<!doctype html><html><head><title>${escapeHtml(title)}</title>` +
      `<style>body{margin:0}img{width:100%;}</style></head>` +
      `<body><img src="${dataUrl}" onload="window.print()" /></body></html>`
  );
  win.document.close();
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
