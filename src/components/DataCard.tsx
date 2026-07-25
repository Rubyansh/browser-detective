"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { INFO, type DataPointInfo } from "@/lib/info";

interface Props {
  /** Key into the INFO map for the description + tip popover. */
  infoKey: string;
  /** Short label shown on the card. */
  label: string;
  /** Primary value displayed. */
  value: string | number;
  /** Optional icon. */
  icon?: ReactNode;
  /** Optional status color for the value text. */
  valueColor?: string;
}

export default function DataCard({ infoKey, label, value, icon, valueColor }: Props) {
  const [open, setOpen] = useState(false);
  const info: DataPointInfo | undefined = INFO[infoKey];

  return (
    <>
      {/* Card */}
      <button
        onClick={() => setOpen(true)}
        className="w-full text-left border border-[#2a2a2a] bg-[#111] px-4 py-3
                   transition-colors duration-150 hover:bg-[#1a1a1a]
                   focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
      >
        <div className="flex items-center justify-between mb-0.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#f97316]">
            {label}
          </span>
          {icon && <span className="w-3.5 h-3.5 text-white/30">{icon}</span>}
        </div>
        <div
          className="font-mono text-sm font-medium truncate"
          style={valueColor ? { color: valueColor } : { color: "#e2e8f0" }}
        >
          {value}
        </div>
      </button>

      {/* Popover / modal */}
      {open && info && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-md border border-[#2a2a2a] bg-[#0d0d0d] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 font-mono text-sm text-white/40 hover:text-white transition-colors"
            >
              ✕
            </button>

            {/* Title */}
            <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#f97316] mb-2">
              {label}
            </h3>

            {/* Value shown */}
            <p className="font-mono text-xs text-white mb-4 p-2 bg-black/50 border border-[#2a2a2a]">
              {value}
            </p>

            {/* Description */}
            <p className="font-mono text-xs text-white/70 mb-4 leading-relaxed">
              {info.description}
            </p>

            {/* Tip */}
            <div className="border-t border-[#2a2a2a] pt-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#f97316] mb-1">
                Privacy Tip
              </p>
              <p className="font-mono text-xs text-white/60 leading-relaxed">
                {info.tip}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Fallback if infoKey not found */}
      {open && !info && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={() => setOpen(false)}
        >
          <div className="border border-[#2a2a2a] bg-[#0d0d0d] p-6">
            <p className="font-mono text-xs text-white/60">{label}</p>
            <button
              onClick={() => setOpen(false)}
              className="mt-3 font-mono text-xs text-[#f97316] underline"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
