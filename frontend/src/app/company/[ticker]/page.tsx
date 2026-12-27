"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  BarChart3,
  GitCompare,
  FileUp,
  Bot,
  FileText,
  Trash2,
  Download,
  Send,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  Quote,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { api, getStoredToken } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type {
  CompanyDetail,
  FinancialMetric,
  PeriodComparisonResponse,
  FinancialDocument,
  ResearchAnswer,
  AnalysisReport,
} from "@/lib/types";

type TabKey = "financials" | "compare" | "documents" | "ai" | "report";

export default function CompanyResearchPage() {
  const params = useParams();
  const rawTicker = typeof params.ticker === "string" ? params.ticker : "";
  const ticker = decodeURIComponent(rawTicker);
  const { user } = useAuth();

  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [metrics, setMetrics] = useState<FinancialMetric[]>([]);
  const [periods, setPeriods] = useState<string[]>([]);
  const [documents, setDocuments] = useState<FinancialDocument[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("financials");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Watchlist toggle
  const [watchlistBusy, setWatchlistBusy] = useState(false);

  // Period Comparison state
  const [currPeriod, setCurrPeriod] = useState("");
  const [prevPeriod, setPrevPeriod] = useState("");
  const [compType, setCompType] = useState("YoY");
  const [comparison, setComparison] = useState<PeriodComparisonResponse | null>(
    null
  );
  const [comparing, setComparing] = useState(false);

  // PDF Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [docType, setDocType] = useState("Quarterly Results");
  const [docPeriod, setDocPeriod] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadError, setUploadError] = useState("");

  // AI Research state
  const [question, setQuestion] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [answers, setAnswers] = useState<
    { question: string; response: ResearchAnswer }[]
  >([]);
  const [asking, setAsking] = useState(false);

  // 10-point report
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  const loadData = useCallback(async () => {
    if (!ticker) return;
    setLoading(true);
    setError("");
    try {
      const comp = await api.getCompanyBySymbol(ticker);
      setCompany(comp);

      const [mList, pList] = await Promise.all([
        api.getCompanyMetrics(comp.id),
        api.getCompanyPeriods(comp.id),
      ]);
      setMetrics(mList);
      setPeriods(pList);
      if (pList.length >= 2) {
        setCurrPeriod(pList[0]);
        setPrevPeriod(pList[1]);
      } else if (pList.length === 1) {
        setCurrPeriod(pList[0]);
        setPrevPeriod(pList[0]);
      }

      if (getStoredToken()) {
        const docs = await api.listCompanyDocuments(comp.id).catch(() => []);
        setDocuments(docs);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load company");
    } finally {
      setLoading(false);
    }
  }, [ticker]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleWatchlist = async () => {
    if (!company || !user) return;
    setWatchlistBusy(true);
    try {
      if (company.in_watchlist) {
        await api.removeFromWatchlist(company.id);
        setCompany({ ...company, in_watchlist: false });
      } else {
        await api.addToWatchlist({ company_id: company.id });
        setCompany({ ...company, in_watchlist: true });
      }
    } finally {
      setWatchlistBusy(false);
    }
  };

  const handleRunComparison = async () => {
    if (!company || !currPeriod || !prevPeriod) return;
    setComparing(true);
    try {
      const res = await api.comparePeriods(company.id, {
        current_period: currPeriod,
        previous_period: prevPeriod,
        comparison_type: compType,
        accounting_basis: "Consolidated",
      });
      setComparison(res);
    } finally {
      setComparing(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !uploadFile) return;
    setUploading(true);
    setUploadError("");
    setUploadStatus("Uploading & extracting text/tables...");
    try {
      const formData = new FormData();
      formData.append("company_id", company.id);
      formData.append("document_type", docType);
      if (docPeriod.trim()) formData.append("reporting_period", docPeriod.trim());
      formData.append("file", uploadFile);

      await api.uploadDocument(formData);
      setUploadStatus("Completed: Text, tables, and metrics extracted.");
      setUploadFile(null);
      setDocPeriod("");
      await loadData();
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error ? err.message : "PDF extraction failed"
      );
      setUploadStatus("");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    await api.deleteDocument(docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !question.trim()) return;
    const q = question.trim();
    setAsking(true);
    setQuestion("");
    try {
      const res = await api.askQuestion({
        company_id: company.id,
        question: q,
        session_id: sessionId,
      });
      setSessionId(res.session_id);
      setAnswers((prev) => [...prev, { question: q, response: res }]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "AI query failed");
    } finally {
      setAsking(false);
    }
  };

  const handleLoadReport = async () => {
    if (!company) return;
    setLoadingReport(true);
    try {
      const res = await api.getInsightsReport(company.id);
      setReport(res);
    } finally {
      setLoadingReport(false);
    }
  };

  // Group metrics for latest period and chart
  const latestPeriod = company?.latest_period || periods[0];
  const latestMetrics = metrics.filter((m) => m.reporting_period === latestPeriod);
  const metricByName = Object.fromEntries(
    latestMetrics.map((m) => [m.metric_name, m])
  );

  // Compute chart data grouped by period
  const chartDataMap: Record<
    string,
    { period: string; revenue?: number; operating_profit?: number; net_profit?: number }
  > = {};
  for (const m of metrics) {
    if (!chartDataMap[m.reporting_period]) {
      chartDataMap[m.reporting_period] = { period: m.reporting_period };
    }
    if (m.metric_name === "revenue")
      chartDataMap[m.reporting_period].revenue = m.metric_value;
    if (m.metric_name === "operating_profit")
      chartDataMap[m.reporting_period].operating_profit = m.metric_value;
    if (m.metric_name === "net_profit")
      chartDataMap[m.reporting_period].net_profit = m.metric_value;
  }
  const chartData = Object.values(chartDataMap).reverse();

  const rev = metricByName["revenue"]?.metric_value;
  const op = metricByName["operating_profit"]?.metric_value;
  const pat = metricByName["net_profit"]?.metric_value;
  const opMargin = rev && op ? ((op / rev) * 100).toFixed(2) + "%" : "N/A";
  const netMargin = rev && pat ? ((pat / rev) * 100).toFixed(2) + "%" : "N/A";

  return (
    <AppShell requireAuth={false}>
      {loading ? (
        <div className="p-8 text-sm text-slate-400">
          Loading company profile &amp; filings...
        </div>
      ) : error || !company ? (
        <div className="p-8 rounded-xl bg-[#0D1322] border border-red-500/30 text-red-400 text-sm">
          {error || "Company not found"}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Breadcrumb */}
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Explore Stocks</span>
          </Link>

          {/* Company Header */}
          <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  {company.ticker}
                </span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {company.exchange}
                </span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  {company.market === "IN" ? "India" : "United States"} •{" "}
                  {company.currency}
                </span>
                {company.sector && (
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800/60 text-slate-300">
                    {company.sector}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold text-white">{company.name}</h1>
              <p className="text-sm text-slate-400 mt-2 max-w-3xl leading-relaxed">
                {company.description}
              </p>
              <p className="text-xs font-mono text-slate-500 mt-3">
                Latest Reported Period:{" "}
                <span className="text-slate-300">
                  {latestPeriod || "Not yet uploaded"}
                </span>{" "}
                | Live Stock Price:{" "}
                <span className="text-amber-400">
                  Unavailable (Filings Mode)
                </span>
              </p>
            </div>

            {user && (
              <button
                onClick={handleToggleWatchlist}
                disabled={watchlistBusy}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 shrink-0 border transition-colors ${
                  company.in_watchlist
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
                    : "bg-[#111827] text-slate-200 border-slate-700 hover:border-sky-500/50"
                }`}
              >
                {company.in_watchlist ? (
                  <>
                    <BookmarkCheck className="w-4 h-4" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Add to Watchlist</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            {[
              { id: "financials", label: "Financials & Charts", icon: BarChart3 },
              { id: "compare", label: "Period Comparison", icon: GitCompare },
              { id: "documents", label: "PDF Filings & Upload", icon: FileUp },
              { id: "ai", label: "AI Research Assistant", icon: Bot },
              { id: "report", label: "10-Point Insights", icon: FileText },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id as TabKey);
                    if (t.id === "report" && !report && user) {
                      handleLoadReport();
                    }
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                    active
                      ? "bg-sky-500 text-slate-950 font-semibold"
                      : "bg-[#0D1322] text-slate-300 border border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: FINANCIALS & CHARTS */}
          {activeTab === "financials" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  {
                    label: "Revenue",
                    val: metricByName["revenue"],
                  },
                  {
                    label: "Operating Profit",
                    val: metricByName["operating_profit"],
                  },
                  {
                    label: "Net Profit (PAT)",
                    val: metricByName["net_profit"],
                  },
                  {
                    label: "Earnings Per Share",
                    val: metricByName["eps"],
                  },
                  {
                    label: "Total Debt",
                    val: metricByName["total_debt"],
                  },
                  {
                    label: "Cash & Equivalents",
                    val: metricByName["cash_and_equivalents"],
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-xl bg-[#0D1322] border border-slate-800"
                  >
                    <p className="text-xs text-slate-400">{item.label}</p>
                    <p className="text-lg font-mono font-semibold text-white mt-1">
                      {item.val
                        ? `${item.val.metric_value.toLocaleString()} ${item.val.unit}`
                        : "Not Disclosed"}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 mt-1 truncate">
                      {item.val ? item.val.source_reference : "Awaiting filing"}
                    </p>
                  </div>
                ))}

                <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800">
                  <p className="text-xs text-slate-400">Operating Margin</p>
                  <p className="text-lg font-mono font-semibold text-sky-400 mt-1">
                    {opMargin}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 mt-1">
                    Deterministic calculation
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0D1322] border border-slate-800">
                  <p className="text-xs text-slate-400">Net Profit Margin</p>
                  <p className="text-lg font-mono font-semibold text-emerald-400 mt-1">
                    {netMargin}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 mt-1">
                    Deterministic calculation
                  </p>
                </div>
              </div>

              {/* Historical Performance Chart */}
              {chartData.length > 0 && (
                <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800">
                  <h3 className="text-sm font-semibold text-white mb-4">
                    Historical Financial Performance ({company.currency})
                  </h3>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                        <XAxis
                          dataKey="period"
                          stroke="#94A3B8"
                          fontSize={12}
                        />
                        <YAxis stroke="#94A3B8" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0A0E17",
                            borderColor: "#1E293B",
                            color: "#F1F5F9",
                            fontSize: "12px",
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: "12px" }} />
                        <Bar
                          dataKey="revenue"
                          name="Revenue"
                          fill="#0EA5E9"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="operating_profit"
                          name="Operating Profit"
                          fill="#38BDF8"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="net_profit"
                          name="Net Profit"
                          fill="#10B981"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PERIOD COMPARISON ENGINE */}
          {activeTab === "compare" && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-[#0D1322] border border-slate-800 flex flex-wrap items-end gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Current Period
                  </label>
                  <select
                    value={currPeriod}
                    onChange={(e) => setCurrPeriod(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white"
                  >
                    {periods.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Baseline / Previous Period
                  </label>
                  <select
                    value={prevPeriod}
                    onChange={(e) => setPrevPeriod(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white"
                  >
                    {periods.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Comparison Type
                  </label>
                  <select
                    value={compType}
                    onChange={(e) => setCompType(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white"
                  >
                    <option value="YoY">Year-over-Year (YoY)</option>
                    <option value="QoQ">Quarter-over-Quarter (QoQ)</option>
                    <option value="FY_over_FY">Annual (FY vs FY)</option>
                  </select>
                </div>

                <button
                  onClick={handleRunComparison}
                  disabled={comparing || periods.length === 0}
                  className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs"
                >
                  {comparing ? "Computing..." : "Run Deterministic Comparison"}
                </button>
              </div>

              {comparison && (
                <div className="rounded-xl bg-[#0D1322] border border-slate-800 overflow-hidden">
                  {comparison.warnings.length > 0 && (
                    <div className="p-4 bg-amber-500/10 border-b border-amber-500/30 text-amber-300 text-xs space-y-1">
                      {comparison.warnings.map((w, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#111827] text-slate-400 font-mono uppercase">
                        <tr>
                          <th className="px-5 py-3">Metric</th>
                          <th className="px-5 py-3 text-right">
                            {comparison.current_period}
                          </th>
                          <th className="px-5 py-3 text-right">
                            {comparison.previous_period}
                          </th>
                          <th className="px-5 py-3 text-right">Abs Change</th>
                          <th className="px-5 py-3 text-right">% Change</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {comparison.metrics.map((m) => (
                          <tr key={m.metric_name} className="hover:bg-slate-800/30">
                            <td className="px-5 py-3.5 font-medium text-slate-200">
                              {m.metric_display_name}
                              {m.notes && (
                                <p className="text-[11px] text-amber-400 mt-0.5">
                                  {m.notes}
                                </p>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right font-mono text-white">
                              {m.current_value !== null &&
                              m.current_value !== undefined
                                ? `${m.current_value.toLocaleString()} ${m.unit}`
                                : "N/A"}
                            </td>
                            <td className="px-5 py-3.5 text-right font-mono text-slate-400">
                              {m.previous_value !== null &&
                              m.previous_value !== undefined
                                ? `${m.previous_value.toLocaleString()} ${m.unit}`
                                : "N/A"}
                            </td>
                            <td className="px-5 py-3.5 text-right font-mono text-slate-300">
                              {m.absolute_change !== null &&
                              m.absolute_change !== undefined
                                ? `${m.absolute_change > 0 ? "+" : ""}${m.absolute_change.toLocaleString()}`
                                : "—"}
                            </td>
                            <td className="px-5 py-3.5 text-right font-mono">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${
                                  m.direction === "up"
                                    ? "bg-emerald-500/10 text-emerald-400"
                                    : m.direction === "down"
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-slate-800 text-slate-400"
                                }`}
                              >
                                {m.direction === "up" && (
                                  <TrendingUp className="w-3 h-3" />
                                )}
                                {m.direction === "down" && (
                                  <TrendingDown className="w-3 h-3" />
                                )}
                                {m.direction === "flat" && (
                                  <Minus className="w-3 h-3" />
                                )}
                                {m.percentage_change !== null &&
                                m.percentage_change !== undefined
                                  ? `${m.percentage_change > 0 ? "+" : ""}${m.percentage_change}%`
                                  : "N/A"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PDF FILINGS & UPLOAD */}
          {activeTab === "documents" && (
            <div className="space-y-6">
              {!user ? (
                <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 text-sm text-slate-300">
                  Please{" "}
                  <Link href="/login" className="text-sky-400 underline">
                    sign in
                  </Link>{" "}
                  to upload and manage private financial PDF filings.
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleUpload}
                    className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 space-y-4"
                  >
                    <h3 className="text-sm font-semibold text-white">
                      Upload Financial Report (PDF)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Document Type
                        </label>
                        <select
                          value={docType}
                          onChange={(e) => setDocType(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white"
                        >
                          <option value="Quarterly Results">
                            Quarterly Results
                          </option>
                          <option value="Annual Report">Annual Report</option>
                          <option value="Investor Presentation">
                            Investor Presentation
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Reporting Period (optional)
                        </label>
                        <input
                          type="text"
                          value={docPeriod}
                          onChange={(e) => setDocPeriod(e.target.value)}
                          placeholder="e.g. Q4 FY24"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0E17] border border-slate-700 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          PDF File (Max 30MB)
                        </label>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          required
                          onChange={(e) =>
                            setUploadFile(e.target.files?.[0] || null)
                          }
                          className="w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-slate-800 file:text-sky-400 file:text-xs"
                        />
                      </div>
                    </div>

                    {uploadStatus && (
                      <p className="text-xs text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{uploadStatus}</span>
                      </p>
                    )}
                    {uploadError && (
                      <p className="text-xs text-red-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        <span>{uploadError}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={uploading || !uploadFile}
                      className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs"
                    >
                      {uploading
                        ? "Extracting Text & Tables..."
                        : "Upload & Process PDF"}
                    </button>
                  </form>

                  <div className="rounded-xl bg-[#0D1322] border border-slate-800 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-800">
                      <h3 className="text-sm font-semibold text-white">
                        Your Uploaded Filings ({documents.length})
                      </h3>
                    </div>
                    {documents.length === 0 ? (
                      <div className="p-6 text-xs text-slate-400">
                        No personal PDFs uploaded for {company.ticker} yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-800">
                        {documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="px-5 py-4 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {doc.filename}
                              </p>
                              <p className="text-xs text-slate-400 font-mono mt-0.5">
                                {doc.document_type} •{" "}
                                {doc.reporting_period || "Auto-detected"} •{" "}
                                {doc.page_count} pages • Status:{" "}
                                <span
                                  className={
                                    doc.processing_status === "Completed"
                                      ? "text-emerald-400"
                                      : "text-red-400"
                                  }
                                >
                                  {doc.processing_status}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <a
                                href={api.getDocumentDownloadUrl(doc.id)}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                                title="Download PDF"
                              >
                                <Download className="w-4 h-4" />
                              </a>
                              <button
                                onClick={() => handleDeleteDoc(doc.id)}
                                className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400"
                                title="Delete document"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 4: AI RESEARCH ASSISTANT */}
          {activeTab === "ai" && (
            <div className="space-y-4">
              {!user ? (
                <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 text-sm text-slate-300">
                  Please{" "}
                  <Link href="/login" className="text-sky-400 underline">
                    sign in
                  </Link>{" "}
                  to ask questions and save research sessions.
                </div>
              ) : (
                <div className="rounded-xl bg-[#0D1322] border border-slate-800 p-5 space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Explain the latest quarterly results.",
                      "Compare this quarter with the same quarter last year.",
                      "Has the company's debt increased?",
                      "What are the financial risks visible in these reports?",
                    ].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setQuestion(preset)}
                        className="px-3 py-1.5 rounded-lg bg-[#111827] border border-slate-800 hover:border-sky-500/40 text-xs text-slate-300 transition-colors"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  {/* Conversation Feed */}
                  <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                    {answers.length === 0 && (
                      <p className="text-xs text-slate-500 py-6 text-center">
                        Ask a question below. All factual claims are grounded in
                        verified filings &amp; uploaded PDFs with page citations.
                      </p>
                    )}

                    {answers.map((item, idx) => (
                      <div key={idx} className="space-y-3">
                        <div className="p-3.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sm text-sky-100">
                          <span className="text-[11px] font-mono uppercase text-sky-400 block mb-1">
                            Your Question
                          </span>
                          {item.question}
                        </div>

                        <div className="p-5 rounded-lg bg-[#0A0E17] border border-slate-800 space-y-4">
                          <div>
                            <span className="text-[11px] font-mono uppercase text-emerald-400 flex items-center gap-1 mb-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Evidence-Backed Summary
                            </span>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {item.response.summary}
                            </p>
                          </div>

                          {item.response.facts.length > 0 && (
                            <div>
                              <h4 className="text-xs font-mono uppercase text-sky-400 mb-1.5">
                                Reported Facts
                              </h4>
                              <ul className="space-y-1 text-xs text-slate-300">
                                {item.response.facts.map((f, i) => (
                                  <li key={i}>• {f}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.response.interpretations.length > 0 && (
                            <div>
                              <h4 className="text-xs font-mono uppercase text-slate-400 mb-1.5">
                                Analytical Interpretations
                              </h4>
                              <ul className="space-y-1 text-xs text-slate-400">
                                {item.response.interpretations.map((interp, i) => (
                                  <li key={i}>• {interp}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {item.response.missing_information.length > 0 && (
                            <div className="p-2.5 rounded bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                              <strong>Missing Information:</strong>{" "}
                              {item.response.missing_information.join(" ")}
                            </div>
                          )}

                          {item.response.citations.length > 0 && (
                            <div>
                              <h4 className="text-xs font-mono uppercase text-slate-400 mb-2 flex items-center gap-1">
                                <Quote className="w-3.5 h-3.5" />
                                Source Citations ({item.response.citations.length})
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {item.response.citations.map((c, i) => (
                                  <div
                                    key={i}
                                    className="p-2.5 rounded bg-[#111827] border border-slate-800 text-[11px]"
                                  >
                                    <div className="flex items-center justify-between text-sky-400 font-mono mb-1">
                                      <span className="truncate">
                                        {c.document_name} (p.{c.page || 1})
                                      </span>
                                      <span
                                        className={
                                          c.verified
                                            ? "text-emerald-400"
                                            : "text-amber-400"
                                        }
                                      >
                                        {c.verified ? "Verified" : "Unverified"}
                                      </span>
                                    </div>
                                    <p className="text-slate-400 italic line-clamp-3">
                                      &ldquo;{c.source_excerpt}&rdquo;
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAskAI} className="flex gap-2 pt-2 border-t border-slate-800">
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder={`Ask about ${company.ticker}'s revenue, margins, debt, or uploaded PDFs...`}
                      className="flex-1 px-4 py-2.5 rounded-lg bg-[#0A0E17] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="submit"
                      disabled={asking || !question.trim()}
                      className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-sm flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      <span>{asking ? "Analyzing..." : "Ask"}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: 10-POINT INSIGHTS REPORT */}
          {activeTab === "report" && (
            <div className="space-y-4">
              {!user ? (
                <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 text-sm text-slate-300">
                  Please{" "}
                  <Link href="/login" className="text-sky-400 underline">
                    sign in
                  </Link>{" "}
                  to generate the 10-point institutional insights report.
                </div>
              ) : loadingReport ? (
                <div className="p-8 text-sm text-slate-400">
                  Generating 10-point financial audit...
                </div>
              ) : report ? (
                <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        10-Point Institutional Financial Insights
                      </h3>
                      <p className="text-xs font-mono text-slate-400 mt-0.5">
                        Reporting Period: {report.reporting_period}
                      </p>
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      NEUTRAL AUDIT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-mono uppercase text-sky-400">
                          1. Business &amp; Reporting Overview
                        </h4>
                        <p className="text-slate-300 mt-1">{report.overview}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-sky-400">
                          2. Revenue Performance
                        </h4>
                        <p className="text-slate-300 mt-1">
                          {report.revenue_performance}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-sky-400">
                          3. Profitability Changes
                        </h4>
                        <p className="text-slate-300 mt-1">
                          {report.profitability_changes}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-sky-400">
                          4. Debt &amp; Liquidity Observations
                        </h4>
                        <p className="text-slate-300 mt-1">
                          {report.debt_and_liquidity}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-sky-400">
                          5. Cash-Flow Observations
                        </h4>
                        <p className="text-slate-300 mt-1">
                          {report.cash_flow_observations}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-mono uppercase text-emerald-400">
                          6. Positive Developments
                        </h4>
                        <ul className="text-slate-300 mt-1 space-y-1 text-xs">
                          {report.positive_developments.map((p, i) => (
                            <li key={i}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-red-400">
                          7. Potential Concerns
                        </h4>
                        <ul className="text-slate-300 mt-1 space-y-1 text-xs">
                          {report.potential_concerns.map((p, i) => (
                            <li key={i}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-slate-400">
                          8. Changes from Previous Periods
                        </h4>
                        <ul className="text-slate-300 mt-1 space-y-1 text-xs">
                          {report.changes_from_previous_periods.map((p, i) => (
                            <li key={i}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-mono uppercase text-amber-400">
                          9. Missing or Inconsistent Info
                        </h4>
                        <ul className="text-slate-300 mt-1 space-y-1 text-xs">
                          {report.missing_or_inconsistent_info.length > 0 ? (
                            report.missing_or_inconsistent_info.map((p, i) => (
                              <li key={i}>• {p}</li>
                            ))
                          ) : (
                            <li>• Core income &amp; balance sheet lines present.</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 text-xs text-slate-400">
                    <strong className="text-slate-200">
                      10. Sources Used ({report.sources_used.length}):
                    </strong>{" "}
                    {report.sources_used
                      .map((s) => `${s.document_name} (p.${s.page})`)
                      .join(" • ")}
                    <p className="mt-2 text-[11px] text-slate-500">
                      {report.disclaimer}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
