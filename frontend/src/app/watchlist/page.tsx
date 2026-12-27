"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, Save, ArrowRight, Plus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { WatchlistItem, Company } from "@/lib/types";

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedAddId, setSelectedAddId] = useState("");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadWatchlist = async () => {
    setLoading(true);
    try {
      const [wl, comps] = await Promise.all([
        api.getWatchlist(),
        api.listCompanies(),
      ]);
      setItems(wl);
      setCompanies(comps);
      const drafts: Record<string, string> = {};
      wl.forEach((w) => {
        drafts[w.id] = w.notes || "";
      });
      setNotesDraft(drafts);
      if (comps.length > 0 && !selectedAddId) {
        setSelectedAddId(comps[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWatchlist();
  }, []);

  const handleAdd = async () => {
    if (!selectedAddId) return;
    await api.addToWatchlist({ company_id: selectedAddId });
    await loadWatchlist();
  };

  const handleSaveNotes = async (id: string) => {
    setSavingId(id);
    try {
      await api.updateWatchlistItem(id, { notes: notesDraft[id] ?? "" });
    } finally {
      setSavingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    await api.removeFromWatchlist(id);
    setItems((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-emerald-400" />
              <span>My Watchlist</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Track companies and persist your private research notes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedAddId}
              onChange={(e) => setSelectedAddId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#0D1322] border border-slate-700 text-xs text-white"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.ticker} — {c.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleAdd}
              className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading watchlist...</div>
        ) : items.length === 0 ? (
          <div className="p-10 rounded-xl bg-[#0D1322] border border-slate-800 text-center text-sm text-slate-400">
            Your watchlist is empty. Add a company above or from any Company
            Research page.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((w) => (
              <div
                key={w.id}
                className="p-5 rounded-xl bg-[#0D1322] border border-slate-800 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-sky-400">
                        {w.company.ticker}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {w.company.exchange}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white mt-1">
                      {w.company.name}
                    </h3>
                  </div>

                  <button
                    onClick={() => handleRemove(w.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                    Research Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notesDraft[w.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({
                        ...prev,
                        [w.id]: e.target.value,
                      }))
                    }
                    placeholder="Record thesis, key risks, or filing follow-ups..."
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <button
                    onClick={() => handleSaveNotes(w.id)}
                    disabled={savingId === w.id}
                    className="px-3 py-1.5 rounded-lg bg-[#111827] border border-slate-700 hover:border-sky-500/40 text-xs text-slate-200 flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5 text-sky-400" />
                    <span>{savingId === w.id ? "Saving..." : "Save Note"}</span>
                  </button>

                  <Link
                    href={`/company/${encodeURIComponent(w.company.ticker)}`}
                    className="text-xs text-sky-400 hover:text-sky-300 font-medium flex items-center gap-1"
                  >
                    <span>Open Research</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
