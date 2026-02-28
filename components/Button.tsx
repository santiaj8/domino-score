"use client";

import React from "react";
import clsx from "clsx";
import { hapticLight } from "./haptics";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "green" | "blue" | "purple" | "orange" | "stone" | "ghost" | "danger";
};

export function Button({ variant = "blue", className, onClick, ...rest }: Props) {
  const base =
    "select-none rounded-lg px-4 py-3 text-base font-extrabold tracking-tight " +
    "transition active:scale-[0.98] focus:outline-none disabled:opacity-50 disabled:active:scale-100";

  const bevelGloss =
    "relative overflow-hidden border " +
    "shadow-[0_14px_30px_rgba(0,0,0,0.60)] " +
    "before:absolute before:inset-0 before:content-[''] " +
    "before:shadow-[inset_0_2px_0_rgba(255,255,255,0.24),inset_0_-8px_16px_rgba(0,0,0,0.55)] " +
    "after:absolute after:inset-0 after:content-[''] " +
    "after:bg-[linear-gradient(180deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.10)_18%,rgba(255,255,255,0.00)_55%)] " +
    "after:opacity-90 " +
    "hover:brightness-[1.06] active:brightness-[1.10] active:after:opacity-70";

  /**
   * Color selections:
   * Emerald: E3 -> emerald-500
   * Blue:    B1 -> blue-600
   * Orange:  O4 -> orange-500
   * Red:     R3 -> red-600
   * Stone:   S1 -> stone-600
   */
  const styles: Record<string, string> = {
    // E3
    green:
      "bg-emerald-500 text-slate-950 border-emerald-200/45 " +
      "shadow-[0_0_30px_rgba(16,185,129,0.50),0_14px_30px_rgba(0,0,0,0.60)]",

    // B1
    blue:
      "bg-blue-600 text-slate-950 border-blue-200/45 " +
      "shadow-[0_0_30px_rgba(59,130,246,0.50),0_14px_30px_rgba(0,0,0,0.60)]",

    purple:
      "bg-fuchsia-600 text-slate-950 border-fuchsia-200/40 " +
      "shadow-[0_0_28px_rgba(217,70,239,0.40),0_14px_30px_rgba(0,0,0,0.60)]",

    // O4
    orange:
      "bg-orange-500 text-slate-950 border-orange-200/45 " +
      "shadow-[0_0_28px_rgba(249,115,22,0.45),0_14px_30px_rgba(0,0,0,0.60)]",

    // S1
    stone:
      "bg-stone-600 text-slate-950 border-stone-200/35 " +
      "shadow-[0_0_18px_rgba(255,255,255,0.10),0_14px_30px_rgba(0,0,0,0.60)]",

    // R3
    danger:
      "bg-red-600 text-slate-950 border-red-200/45 " +
      "shadow-[0_0_28px_rgba(239,68,68,0.45),0_14px_30px_rgba(0,0,0,0.60)]",

    ghost:
      "bg-slate-950/55 text-slate-100 border-slate-700/75 " +
      "shadow-[0_0_18px_rgba(255,255,255,0.08),0_14px_30px_rgba(0,0,0,0.60)] " +
      "after:bg-[linear-gradient(180deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0.06)_18%,rgba(255,255,255,0.00)_55%)]",
  };

  return (
    <button
      {...rest}
      className={clsx(base, bevelGloss, "arcade-noise", styles[variant], className)}
      onClick={(e) => {
        hapticLight();
        onClick?.(e);
      }}
    />
  );
}