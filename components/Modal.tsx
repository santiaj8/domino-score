"use client";

import React, { useEffect } from "react";
import clsx from "clsx";

export function Modal({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} aria-hidden />

      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-md">
        <div
          className={clsx(
            "rounded-t-3xl border border-slate-700/70 bg-slate-950/85 backdrop-blur",
            "shadow-[0_0_35px_rgba(56,189,248,0.14)] arcade-noise"
          )}
        >
          <div className="px-5 pt-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold tracking-tight text-slate-100">
                {title}
              </h2>
              <button
                className="rounded-xl px-3 py-1 text-sm font-bold text-slate-200 border border-slate-700/70 bg-slate-950/50 hover:bg-slate-900/60 active:scale-[0.98]"
                onClick={onClose}
              >
                Close
              </button>
            </div>

            <div className="mt-4 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent" />
          </div>

          <div className="p-5">{children}</div>
          <div className="h-safe-bottom" />
        </div>
      </div>
    </div>
  );
}