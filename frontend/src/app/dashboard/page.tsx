"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bookmark,
  Bot,
  ArrowRight,
  Building2,
  AlertCircle,
  Activity,
  FileSearch,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Company, WatchlistItem, ResearchSession } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [market, setMarket] = useState<string>(user?.preferred_market || "ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [sessions, setSessions] = useState<ResearchSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const mFilter = market === "ALL" ? undefined : market;
        const [comps, wl, sess] = await Promise.all([
          api.listCompanies({ market: mFilter }),
          api.getWatchlist().catch(() => []),
          api.listResearchSessions().catch(() => []),
        ]);
        if (!mounted) return;
        setCompanies(comps);
        setWatchlist(wl);
        setSessions(sess);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [market]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header & Market Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {user?.full_name || "Researcher"}
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Institutional filings, deterministic comparisons, and cited AI
              research.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#0D1322] p-1 rounded-lg border border-slate-800 self-start">
            {[
              { id: "ALL", label: "All Markets" },
              { id: "IN", label: "India (NSE/BSE)" },
              { id: "US", label: "US (NYSE/NASDAQ)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMarket(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  market === tab.id
                    ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Explicit Live Market Data Status Banner */}
        <div className="px-4 py-3 rounded-xl bg-[#0D1322] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong className="text-slate-100">Live Market Feed:</strong>{" "}
              Unavailable (Real-time exchange tick feed not connected). Displaying
              audited financial statement records &amp; uploaded filings.
            </span>
          </div>
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 self-start sm:self-auto">
            FILINGS MODE
          </span>
        </div>

        {/* Stock Search */}
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stocks by name or canonical ticker (e.g. RELIANCE.NS, TCS.NS, AAPL, NVDA)..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0D1322] border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
          >
            Search
          </button>
        </form>

        {/* Activity KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-[#0D1322] border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Covered Companies</span>
              <Building2 className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-mono font-bold text-white mt-2">
              {companies.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {market === "ALL" ? "India & US Exchanges" : `${market} Market`}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#0D1322] border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Saved Watchlist</span>
              <Bookmark className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-mono font-bold text-white mt-2">
              {watchlist.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Tracked equities with notes
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#0D1322] border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>AI Research Sessions</span>
              <Activity className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-2xl font-mono font-bold text-white mt-2">
              {sessions.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Citation-backed Q&amp;A threads
            </p>
          </div>
        </div>

        {/* Main Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Companies List */}
          <div className="lg:col-span-2 rounded-xl bg-[#0D1322] border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileSearch className="w-4 h-4 text-sky-400" />
                <span>Canonical Equities ({market === "ALL" ? "IN & US" : market})</span>
              </h2>
              <Link
                href="/explore"
                className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="p-6 text-sm text-slate-400">
                Loading companies...
              </div>
            ) : (
              <div className="divide-y divide-slate-800/70">
                {companies.map((c) => (
                  <Link
                    key={c.id}
                    href={`/company/${encodeURIComponent(c.ticker)}`}
                    className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-sky-400">
                          {c.ticker}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                          {c.exchange}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800/70 text-slate-400 font-mono">
                          {c.currency}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 truncate mt-0.5">
                        {c.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      <span className="hidden sm:inline text-xs text-slate-400">
                        {c.sector}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-500" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Watchlist & Recent AI Analyses */}
          <div className="space-y-6">
            {/* Saved Watchlist */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-emerald-400" />
                  <span>My Watchlist</span>
                </h2>
                <Link
                  href="/watchlist"
                  className="text-xs text-sky-400 hover:text-sky-300"
                >
                  Manage
                </Link>
              </div>
              {watchlist.length === 0 ? (
                <div className="p-5 text-xs text-slate-400">
                  No companies saved yet. Open any company research page to add it
                  to your watchlist.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/70">
                  {watchlist.slice(0, 4).map((w) => (
                    <Link
                      key={w.id}
                      href={`/company/${encodeURIComponent(w.company.ticker)}`}
                      className="block px-5 py-3 hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-sky-400">
                          {w.company.ticker}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {w.company.exchange}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 truncate mt-0.5">
                        {w.company.name}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent AI Analyses */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-sky-400" />
                  <span>Recent AI Analyses</span>
                </h2>
                <Link
                  href="/history"
                  className="text-xs text-sky-400 hover:text-sky-300"
                >
                  History
                </Link>
              </div>
              {sessions.length === 0 ? (
                <div className="p-5 text-xs text-slate-400">
                  No AI research queries yet. Start a conversation in AI Research.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/70">
                  {sessions.slice(0, 4).map((s) => (
                    <Link
                      key={s.id}
                      href={`/history?session=${s.id}`}
                      className="block px-5 py-3 hover:bg-slate-800/40 transition-colors"
                    >
                      <p className="text-xs font-medium text-slate-200 truncate">
                        {s.title}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                        {s.company_ticker} •{" "}
                        {new Date(s.updated_at).toLocaleDateString()}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
