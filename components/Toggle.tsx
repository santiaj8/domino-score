"use client";

import clsx from "clsx";
import { hapticLight } from "./haptics";

export function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={clsx(
        "w-full rounded-2xl px-4 py-3 text-left font-extrabold tracking-tight transition active:scale-[0.98] border overflow-hidden relative arcade-noise",
        "shadow-[0_10px_25px_rgba(0,0,0,0.35)]",
        value
          ? "bg-amber-400/90 text-slate-950 border-amber-200/50 shadow-[0_0_18px_rgba(250,204,21,0.28)]"
          : "bg-slate-950/45 text-slate-100 border-slate-700/70 shadow-[0_0_18px_rgba(56,189,248,0.10)]"
      )}
      onClick={() => {
        hapticLight();
        onChange(!value);
      }}
    >
      <span className="relative z-10">{label}</span>
      <span className="relative z-10 float-right opacity-85">{value ? "ON" : "OFF"}</span>

      <span
        className={clsx(
          "absolute inset-0 opacity-70",
          value
            ? "bg-[radial-gradient(120%_60%_at_20%_10%,rgba(255,255,255,0.35),transparent_60%)]"
            : "bg-[radial-gradient(120%_60%_at_20%_10%,rgba(255,255,255,0.18),transparent_60%)]"
        )}
      />
    </button>
  );
}