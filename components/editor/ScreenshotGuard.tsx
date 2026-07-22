"use client";

import { useEffect, useState } from "react";

/**
 * Best-effort screenshot/print deterrent for free accounts.
 *
 * Honest limitations: the web platform has NO reliable way to detect OS
 * screenshots (Snipping Tool, macOS ⌘⇧4, phone cameras fire no browser
 * event). What this can do:
 *  - flash the screen black when the PrintScreen key is pressed while the
 *    page has focus (Windows keyboards)
 *  - blank the chart when the browser's print dialog opens (Ctrl/Cmd+P)
 * The free tier also renders a watermark on the canvas as a fallback.
 */
export default function ScreenshotGuard({ enabled }: { enabled: boolean }) {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") {
        setFlash(true);
        setTimeout(() => setFlash(false), 900);
      }
    };

    const onBeforePrint = () => {
      document.body.classList.add("print-blocked");
    };
    const onAfterPrint = () => {
      document.body.classList.remove("print-blocked");
    };

    window.addEventListener("keyup", onKey);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, [enabled]);

  if (!enabled || !flash) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <p className="text-sm font-medium text-white/80">
        Upgrade to export clean, watermark-free charts ✨
      </p>
    </div>
  );
}
