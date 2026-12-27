"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  FileText,
  Calculator,
  ShieldCheck,
  Quote,
  ArrowRight,
  Lock,
  Database,
  CheckCircle2,
  AlertTriangle,
  Globe,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <div className="min-h-screen bg-[#06090F] text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-800/80 bg-[#0A0E17]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a href="#features" className="hover:text-sky-400 transition-colors">
              Capabilities
            </a>
            <a href="#how-it-works" className="hover:text-sky-400 transition-colors">
              Methodology
            </a>
            <a href="#demo-report" className="hover:text-sky-400 transition-colors">
              Sample Audit
            </a>
            <a href="#security" className="hover:text-sky-400 transition-colors">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors flex items-center gap-1.5"
              >
                <span>Open Terminal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D1322] border border-sky-500/30 text-sky-400 text-xs font-mono mb-6">
            <Globe className="w-3.5 h-3.5" />
            <span>INDIA (NSE / BSE) &amp; UNITED STATES (NYSE / NASDAQ)</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]">
            Understand Stocks.{" "}
            <span className="text-sky-400">Decode Financials.</span>{" "}
            Research Smarter.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            StockSage AI is an evidence-backed equity research platform. Upload
            quarterly filings and annual reports, compute deterministic financial
            comparisons, and query AI with every claim anchored to its exact source
            page and table.
          </p>

          {/* Company Research Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-10 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by company or ticker (e.g., RELIANCE.NS, TCS.NS, AAPL, NVDA)..."
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#0D1322] border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 shrink-0"
            >
              <span>Research Company</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
            <span>Canonical tickers:</span>
            {["RELIANCE.NS", "TCS.NS", "INFY.NS", "AAPL", "MSFT", "NVDA"].map(
              (sym) => (
                <Link
                  key={sym}
                  href={`/company/${sym}`}
                  className="px-2.5 py-1 rounded-md bg-[#111827] border border-slate-800 hover:border-sky-500/40 text-slate-300 font-mono transition-colors"
                >
                  {sym}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* Product Feature Highlights */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-widest text-sky-400 mb-2">
              Institutional Architecture
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Built for verifiable financial research — never guesswork.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800/80">
              <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-4">
                <Quote className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Evidence-Backed Citations
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Every AI-generated factual claim is cross-checked against extracted
                document chunks and linked to its reporting period, page, and excerpt.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800/80">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Deterministic Math Engine
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                All YoY, QoQ, and margin calculations run in deterministic Python
                code—never delegated to an LLM—handling zero and negative baselines.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800/80">
              <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                PDF Filing Extraction
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload annual reports, quarterly results, or investor decks.
                PyMuPDF &amp; pdfplumber extract text, tables, and period metadata.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800/80">
              <div className="w-10 h-10 rounded-lg bg-slate-700/30 border border-slate-700 flex items-center justify-center text-slate-300 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">
                Neutral Research Stance
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                No simplistic BUY/SELL signals or fabricated price targets. Clear
                distinction between reported facts, calculations, and interpretations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60 bg-[#0A0E17]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-widest text-sky-400 mb-2">
              Workflow
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              From raw corporate PDF to cited financial insight
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Select Company or Upload PDF",
                desc: "Explore canonical NSE, BSE, NASDAQ, and NYSE companies or upload your own quarterly results and annual reports.",
              },
              {
                step: "02",
                title: "Extract & Validate Statements",
                desc: "Our backend parses financial tables, detects reporting periods and accounting bases (Consolidated vs Standalone), and validates numeric records.",
              },
              {
                step: "03",
                title: "Compare & Query with Citations",
                desc: "Run YoY/QoQ comparisons, compare up to 3 peers, and ask the AI assistant questions backed by verified page excerpts.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl bg-[#0D1322] border border-slate-800"
              >
                <span className="text-xs font-mono text-sky-400 font-semibold">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-semibold text-white mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Research Report (Clearly Labelled Demonstration Data) */}
      <section id="demo-report" className="py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono mb-2">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>DEMONSTRATION DATA ONLY — NOT LIVE MARKET DATA</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Sample Evidence-Backed Research Audit
              </h2>
            </div>
            <Link
              href="/register"
              className="text-sm text-sky-400 hover:text-sky-300 font-medium flex items-center gap-1 shrink-0"
            >
              <span>Create account to analyze real filings</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="rounded-xl bg-[#0D1322] border border-slate-800 overflow-hidden">
            <div className="px-6 py-4 bg-[#111827] border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">
                    Apex Industrial Systems Ltd (DEMO)
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    DEMO SAMPLE
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 font-mono">
                  Period: Q3 FY24 (Consolidated) | Currency: INR (Crore)
                </p>
              </div>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                3 Verified Source Citations
              </span>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-[#0A0E17] border border-slate-800">
                  <p className="text-xs text-slate-400">Revenue (Demo)</p>
                  <p className="text-lg font-mono font-semibold text-white mt-1">
                    ₹14,280 Cr
                  </p>
                  <p className="text-xs font-mono text-emerald-400 mt-1">
                    +11.4% YoY
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#0A0E17] border border-slate-800">
                  <p className="text-xs text-slate-400">Operating Profit (Demo)</p>
                  <p className="text-lg font-mono font-semibold text-white mt-1">
                    ₹2,640 Cr
                  </p>
                  <p className="text-xs font-mono text-emerald-400 mt-1">
                    18.49% Margin
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#0A0E17] border border-slate-800">
                  <p className="text-xs text-slate-400">Net Profit (Demo)</p>
                  <p className="text-lg font-mono font-semibold text-white mt-1">
                    ₹1,790 Cr
                  </p>
                  <p className="text-xs font-mono text-emerald-400 mt-1">
                    +8.2% YoY
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#0A0E17] border border-slate-800">
                  <p className="text-xs text-slate-400">Total Debt (Demo)</p>
                  <p className="text-lg font-mono font-semibold text-white mt-1">
                    ₹3,120 Cr
                  </p>
                  <p className="text-xs font-mono text-red-400 mt-1">
                    +4.0% YoY
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-2">
                    Reported Facts (Source-Grounded)
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-sky-400 mt-1">•</span>
                      <span>
                        Consolidated revenue reached ₹14,280 Crore in Q3 FY24 vs
                        ₹12,818 Crore in Q3 FY23.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-sky-400 mt-1">•</span>
                      <span>
                        Operating margin expanded by 42 bps due to lower raw
                        material input costs.
                      </span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                    Verified Source Citations
                  </h4>
                  <div className="space-y-2">
                    <div className="p-3 rounded-lg bg-[#0A0E17] border border-slate-800 text-xs">
                      <div className="flex items-center justify-between text-sky-400 font-mono mb-1">
                        <span>Demo_Q3_FY24_Filing.pdf — Page 2</span>
                        <span className="text-emerald-400">Verified</span>
                      </div>
                      <p className="text-slate-400 italic">
                        &ldquo;Revenue from Operations for the quarter ended Dec
                        31, 2023 stood at ₹14,280 Crore...&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy & Security Section */}
      <section id="security" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0A0E17] border-b border-slate-800/60">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <Lock className="w-6 h-6 text-sky-400 mb-3" />
              <h3 className="text-base font-semibold text-white mb-2">
                Strict User Data Isolation
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Uploaded PDFs, research sessions, and watchlists are strictly scoped
                to the authenticated user with PostgreSQL Row Level Security
                policies.
              </p>
            </div>
            <div>
              <ShieldCheck className="w-6 h-6 text-emerald-400 mb-3" />
              <h3 className="text-base font-semibold text-white mb-2">
                Untrusted Document Defense
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Uploaded PDFs undergo extension, size, and hash validation, plus
                prompt-injection sanitization before any AI retrieval step.
              </p>
            </div>
            <div>
              <Database className="w-6 h-6 text-sky-400 mb-3" />
              <h3 className="text-base font-semibold text-white mb-2">
                Full Data Ownership
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Delete individual filings, clear research history, or permanently
                erase your account and all associated records at any time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 bg-[#06090F] mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>
              StockSage AI — Financial Research &amp; Educational Analysis Platform.
            </span>
          </div>
          <p className="text-center sm:text-right">
            Not investment advice. No buy/sell signals or price predictions.
          </p>
        </div>
      </footer>
    </div>
  );
}
