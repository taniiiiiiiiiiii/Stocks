"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, ArrowRight, Globe, Building2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { Company } from "@/lib/types";

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [market, setMarket] = useState<string>("ALL");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function fetchCompanies() {
      setLoading(true);
      try {
        const res = await api.listCompanies({
          query: query.trim() || undefined,
          market: market === "ALL" ? undefined : market,
        });
        if (mounted) setCompanies(res);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    const timer = setTimeout(fetchCompanies, 150);
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [query, market]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Explore Stocks</h1>
        <p className="text-sm text-slate-400 mt-1">
          Search canonical company identifiers across Indian (NSE/BSE) and US
          (NYSE/NASDAQ) exchanges.
        </p>
      </div>

      {/* Search & Market Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by company name, ticker (e.g. RELIANCE.NS, AAPL), or sector..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D1322] border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#0D1322] p-1 rounded-xl border border-slate-800 self-start">
          {[
            { id: "ALL", label: "All" },
            { id: "IN", label: "India (IN)" },
            { id: "US", label: "US" },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setMarket(m.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                market === m.id
                  ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                  : "text-slate-400 hover:text-slate-200 border border-transparent"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#0D1322] border border-slate-800 text-center">
          <Building2 className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-300">
            No matching companies found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try searching for RELIANCE.NS, TCS.NS, INFY.NS, AAPL, MSFT, or NVDA.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-xl bg-[#0D1322] border border-slate-800 hover:border-sky-500/40 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-sm font-bold text-sky-400">
                    {c.ticker}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {c.exchange}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/60 text-slate-400">
                      {c.currency}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-semibold text-white">{c.name}</h3>
                <p className="text-xs text-sky-400/80 mt-0.5 flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  <span>
                    {c.market === "IN" ? "India" : "United States"} •{" "}
                    {c.sector || "Equity"}
                  </span>
                </p>

                <p className="text-xs text-slate-400 mt-3 line-clamp-3 leading-relaxed">
                  {c.description}
                </p>
              </div>

              <Link
                href={`/company/${encodeURIComponent(c.ticker)}`}
                className="mt-5 w-full py-2 px-3 rounded-lg bg-[#111827] hover:bg-sky-500 hover:text-slate-950 border border-slate-700 hover:border-sky-500 text-xs font-semibold text-slate-200 transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Open Company Research</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AppShell requireAuth={false}>
      <Suspense
        fallback={
          <div className="text-sm text-slate-400 p-6">Loading explorer...</div>
        }
      >
        <ExploreContent />
      </Suspense>
    </AppShell>
  );
}
