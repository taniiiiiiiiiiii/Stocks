"use client";

import React, { useEffect, useState } from "react";
import { GitCompare, AlertTriangle } from "lucide-react";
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
import { api } from "@/lib/api";
import type { Company, MultiCompanyComparisonResponse } from "@/lib/types";

export default function CompareCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [result, setResult] = useState<MultiCompanyComparisonResponse | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.listCompanies().then((res) => {
      setCompanies(res);
      // Pre-select first 2 companies in same market if available
      const indian = res.filter((c) => c.market === "IN");
      if (indian.length >= 2) {
        setSelectedIds([indian[0].id, indian[1].id]);
      } else if (res.length >= 2) {
        setSelectedIds([res[0].id, res[1].id]);
      }
    });
  }, []);

  const toggleCompany = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) {
      setError("Please select 2 or 3 companies to compare.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.compareCompanies(selectedIds);
      setResult(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  const marginChartData =
    result?.companies.map((c) => ({
      name: c.ticker,
      operating_margin: c.metrics.operating_margin ?? 0,
      net_margin: c.metrics.net_margin ?? 0,
    })) || [];

  const metricRows: { key: string; label: string; isPct?: boolean }[] = [
    { key: "revenue", label: "Revenue" },
    { key: "operating_profit", label: "Operating Profit" },
    { key: "net_profit", label: "Net Profit" },
    { key: "operating_margin", label: "Operating Margin (%)", isPct: true },
    { key: "net_margin", label: "Net Profit Margin (%)", isPct: true },
    { key: "eps", label: "EPS" },
    { key: "total_debt", label: "Total Debt" },
    { key: "cash_and_equivalents", label: "Cash & Equivalents" },
  ];

  return (
    <AppShell requireAuth={false}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <GitCompare className="w-6 h-6 text-sky-400" />
            <span>Compare Companies</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Select 2 or 3 companies to compare financial performance, margins,
            and balance sheet metrics side-by-side.
          </p>
        </div>

        {/* Selector */}
        <div className="p-5 rounded-xl bg-[#0D1322] border border-slate-800 space-y-4">
          <div className="flex flex-wrap gap-2">
            {companies.map((c) => {
              const selected = selectedIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggleCompany(c.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border transition-colors ${
                    selected
                      ? "bg-sky-500/15 border-sky-500/40 text-sky-300 font-semibold"
                      : "bg-[#0A0E17] border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {c.ticker} ({c.currency})
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">
              Selected: {selectedIds.length} / 3 companies
            </span>
            <button
              onClick={handleCompare}
              disabled={loading || selectedIds.length < 2}
              className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-semibold text-xs"
            >
              {loading ? "Comparing..." : "Compare Selected"}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6">
            {result.warnings.length > 0 && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
                {result.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Side-by-side Table */}
            <div className="rounded-xl bg-[#0D1322] border border-slate-800 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#111827] text-slate-300 font-mono">
                  <tr>
                    <th className="px-5 py-3.5">Financial Metric</th>
                    {result.companies.map((col) => (
                      <th key={col.company_id} className="px-5 py-3.5 text-right">
                        <div className="text-sky-400 font-bold">{col.ticker}</div>
                        <div className="text-[10px] text-slate-400 font-normal">
                          {col.reporting_period} • {col.accounting_basis} (
                          {col.currency} {col.unit})
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {metricRows.map((row) => (
                    <tr key={row.key} className="hover:bg-slate-800/30">
                      <td className="px-5 py-3.5 font-medium text-slate-200">
                        {row.label}
                      </td>
                      {result.companies.map((col) => {
                        const val = col.metrics[row.key];
                        return (
                          <td
                            key={col.company_id}
                            className="px-5 py-3.5 text-right font-mono text-white"
                          >
                            {val !== null && val !== undefined
                              ? row.isPct
                                ? `${val.toFixed(2)}%`
                                : `${val.toLocaleString()} ${col.currency}`
                              : "N/A"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Margin Comparison Chart (Currency-Independent %) */}
            <div className="p-6 rounded-xl bg-[#0D1322] border border-slate-800">
              <h3 className="text-sm font-semibold text-white mb-4">
                Profitability Margin Comparison (%)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={marginChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} unit="%" />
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
                      dataKey="operating_margin"
                      name="Operating Margin (%)"
                      fill="#0EA5E9"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="net_margin"
                      name="Net Margin (%)"
                      fill="#10B981"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
