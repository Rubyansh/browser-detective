"use client";

import { useState } from "react";
import { leakColor, leakLabel } from "@/lib/utils";
import { INFO } from "@/lib/info";

interface Props {
  score: number;
  infoKey: string;
}

const labels: Record<string, string> = {
  low: "Minimal",
  moderate: "Moderate",
  elevated: "Distinct",
  high: "High",
  critical: "Unique",
};

export default function ThreatMeter({ score, infoKey }: Props) {
  const [open, setOpen] = useState(false);
  const label = leakLabel(score);
  const color = leakColor(score);
  const text = labels[label];
  const info = INFO[infoKey];

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full text-left border border-[#2a2a2a] bg-[#111] px-4 py-4
                   transition-colors duration-150 hover:bg-[#1a1a1a]
                   focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f97316]"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
            Fingerprint Uniqueness
          </span>
          <span className="font-mono text-xs font-bold" style={{ color }}>
            {score}/100 — {text}
          </span>
        </div>

        <div className="relative h-3 bg-[#1a1a1a] border border-[#2a2a2a]">
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{ width: `${score}%`, backgroundColor: color }}
          />
        </div>

        <div className="flex justify-between mt-1 font-mono text-[10px] text-white/30">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </button>

      {/* Popover */}
      {open && info && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-md border border-[#2a2a2a] bg-[#0d0d0d] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 font-mono text-sm text-white/40 hover:text-white transition-colors"
            >
              ✕
            </button>

            <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#f97316] mb-2">
              Fingerprint Uniqueness
            </h3>

            <p className="font-mono text-xs text-white/70 mb-4 leading-relaxed">
              {info.description}
            </p>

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
    </>
  );
}
