"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, Send, Quote, ShieldCheck, FileUp, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { Company, ResearchAnswer } from "@/lib/types";

export default function AIResearchHubPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [question, setQuestion] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [thread, setThread] = useState<
    { question: string; response: ResearchAnswer }[]
  >([]);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.listCompanies().then((res) => {
      setCompanies(res);
      if (res.length > 0) setSelectedCompanyId(res[0].id);
    });
  }, []);

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyId || !question.trim()) return;
    const q = question.trim();
    setAsking(true);
    setError("");
    setQuestion("");
    try {
      const res = await api.askQuestion({
        company_id: selectedCompanyId,
        question: q,
        session_id: sessionId,
      });
      setSessionId(res.session_id);
      setThread((prev) => [...prev, { question: q, response: res }]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to query AI");
    } finally {
      setAsking(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Bot className="w-6 h-6 text-sky-400" />
              <span>AI Research Assistant</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Ask grounded questions across corporate filings and uploaded PDFs.
            </p>
          </div>

          {selectedCompany && (
            <Link
              href={`/company/${encodeURIComponent(selectedCompany.ticker)}`}
              className="px-3.5 py-2 rounded-lg bg-[#0D1322] border border-slate-700 hover:border-sky-500/40 text-xs text-slate-200 flex items-center gap-1.5 self-start"
            >
              <FileUp className="w-3.5 h-3.5 text-sky-400" />
              <span>Upload PDF for {selectedCompany.display_symbol}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Company Picker */}
        <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800 flex flex-col sm:flex-row sm:items-center gap-4">
          <label className="text-xs font-medium text-slate-300 shrink-0">
            Target Company:
          </label>
          <select
            value={selectedCompanyId}
            onChange={(e) => {
              setSelectedCompanyId(e.target.value);
              setSessionId(undefined);
              setThread([]);
            }}
            className="flex-1 px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-sm text-white"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.ticker} — {c.name} ({c.exchange})
              </option>
            ))}
          </select>
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2">
          {[
            "Explain the latest quarterly results.",
            "Compare this quarter with the same quarter last year.",
            "Has the company's debt increased?",
            "Explain the change in operating margin.",
            "Summarize the financial risks visible in these reports.",
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => setQuestion(preset)}
              className="px-3 py-1.5 rounded-lg bg-[#0D1322] border border-slate-800 hover:border-sky-500/40 text-xs text-slate-300 transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* Chat Workspace */}
        <div className="rounded-xl bg-[#0D1322] border border-slate-800 p-5 space-y-5">
          <div className="space-y-4 min-h-[260px] max-h-[520px] overflow-y-auto pr-1">
            {thread.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                Select a company and ask a question. Every factual claim is
                linked to a verified source passage.
              </div>
            ) : (
              thread.map((item, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="p-3.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sm text-sky-100">
                    {item.question}
                  </div>
                  <div className="p-5 rounded-lg bg-[#0A0E17] border border-slate-800 space-y-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Source-Grounded Answer</span>
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {item.response.summary}
                    </p>
                    {item.response.facts.length > 0 && (
                      <ul className="text-xs text-slate-300 space-y-1 pt-1">
                        {item.response.facts.map((f, i) => (
                          <li key={i}>• {f}</li>
                        ))}
                      </ul>
                    )}
                    {item.response.citations.length > 0 && (
                      <div className="pt-2 border-t border-slate-800">
                        <p className="text-[11px] font-mono uppercase text-slate-400 mb-2 flex items-center gap-1">
                          <Quote className="w-3 h-3" />
                          Verified Citations ({item.response.citations.length})
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.response.citations.map((c, i) => (
                            <div
                              key={i}
                              className="p-2.5 rounded bg-[#111827] border border-slate-800 text-[11px]"
                            >
                              <p className="font-mono text-sky-400 mb-0.5">
                                {c.document_name} (p.{c.page || 1})
                              </p>
                              <p className="text-slate-400 italic line-clamp-2">
                                &ldquo;{c.source_excerpt}&rdquo;
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAsk}
            className="flex gap-2 pt-3 border-t border-slate-800"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a financial research question..."
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#0A0E17] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>{asking ? "Analyzing..." : "Ask"}</span>
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
