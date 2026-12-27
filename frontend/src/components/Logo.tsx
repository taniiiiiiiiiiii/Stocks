import React from "react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-8 h-8 rounded-lg bg-[#0D1322] border border-sky-500/30 flex items-center justify-center shadow-sm">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 17L9.5 11.5L13.5 14.5L20 7"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 7H20V12"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 20H20"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-slate-100">
            StockSage <span className="text-sky-400">AI</span>
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mt-0.5">
            Equity Research
          </span>
        </div>
      )}
    </div>
  );
}
