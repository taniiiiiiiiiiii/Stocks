"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { History, Trash2, Quote, MessageSquare } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { ResearchSession, ResearchMessage } from "@/lib/types";

function HistoryContent() {
  const searchParams = useSearchParams();
  const initialSessionId = searchParams.get("session");
  const [sessions, setSessions] = useState<ResearchSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(initialSessionId);
  const [messages, setMessages] = useState<ResearchMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const res = await api.listResearchSessions();
      setSessions(res);
      if (!activeId && res.length > 0) {
        setActiveId(res[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    api
      .getSessionMessages(activeId)
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [activeId]);

  const handleDelete = async (id: string) => {
    await api.deleteResearchSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <History className="w-6 h-6 text-sky-400" />
          <span>Research History</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Revisit past AI research sessions, source citations, and extracted
          facts.
        </p>
      </div>

      {loading ? (
        <div className="p-6 text-sm text-slate-400">
          Loading research sessions...
        </div>
      ) : sessions.length === 0 ? (
        <div className="p-10 rounded-xl bg-[#0D1322] border border-slate-800 text-center text-sm text-slate-400">
          No research sessions recorded yet. Ask a question in AI Research to
          start your archive.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sessions List */}
          <div className="rounded-xl bg-[#0D1322] border border-slate-800 divide-y divide-slate-800 self-start overflow-hidden">
            {sessions.map((s) => (
              <div
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`p-4 cursor-pointer flex items-start justify-between gap-2 transition-colors ${
                  activeId === s.id
                    ? "bg-sky-500/10 border-l-2 border-l-sky-400"
                    : "hover:bg-slate-800/40"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {s.title}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400 mt-1">
                    {s.company_ticker} •{" "}
                    {new Date(s.updated_at).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(s.id);
                  }}
                  className="p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-slate-800 shrink-0"
                  title="Delete session"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Messages Detail */}
          <div className="lg:col-span-2 rounded-xl bg-[#0D1322] border border-slate-800 p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <MessageSquare className="w-6 h-6 text-slate-600" />
                <span>Select a session on the left to inspect its transcript.</span>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-4 rounded-lg border ${
                    m.role === "user"
                      ? "bg-sky-500/10 border-sky-500/20 text-sky-100 text-sm"
                      : "bg-[#0A0E17] border-slate-800 text-slate-200 text-sm space-y-3"
                  }`}
                >
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">
                    {m.role === "user" ? "Question" : "StockSage AI"} •{" "}
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                  <p className="leading-relaxed">{m.content}</p>

                  {m.facts && m.facts.length > 0 && (
                    <ul className="text-xs text-slate-300 space-y-1">
                      {m.facts.map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  )}

                  {m.citations && m.citations.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                      <p className="text-[10px] font-mono uppercase text-sky-400 flex items-center gap-1">
                        <Quote className="w-3 h-3" />
                        Citations ({m.citations.length})
                      </p>
                      {m.citations.map((c, i) => (
                        <div
                          key={i}
                          className="p-2 rounded bg-[#111827] border border-slate-800 text-[11px] text-slate-400"
                        >
                          <span className="font-mono text-sky-400">
                            {c.document_name} (p.{c.page || 1}):{" "}
                          </span>
                          <span className="italic">
                            &ldquo;{c.source_excerpt}&rdquo;
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResearchHistoryPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="p-6 text-sm text-slate-400">Loading history...</div>
        }
      >
        <HistoryContent />
      </Suspense>
    </AppShell>
  );
}
