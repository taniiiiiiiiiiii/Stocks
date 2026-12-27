import type {
  AuthToken,
  User,
  Company,
  CompanyDetail,
  FinancialMetric,
  PeriodComparisonResponse,
  FinancialDocument,
  ResearchAnswer,
  ResearchSession,
  ResearchMessage,
  AnalysisReport,
  WatchlistItem,
  MultiCompanyComparisonResponse,
} from "./types";

const API_BASE =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "/api/backend"
    : process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("stocksage_token");
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem("stocksage_token", token);
  } else {
    localStorage.removeItem("stocksage_token");
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (errData?.detail) {
        message =
          typeof errData.detail === "string"
            ? errData.detail
            : JSON.stringify(errData.detail);
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export const api = {
  // Auth
  register: (payload: {
    email: string;
    password: string;
    full_name?: string;
    preferred_market?: string;
  }) =>
    apiFetch<AuthToken>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiFetch<AuthToken>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMe: () => apiFetch<User>("/auth/me"),

  updateSettings: (payload: { full_name?: string; preferred_market?: string }) =>
    apiFetch<User>("/auth/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  recoverPassword: (email: string) =>
    apiFetch<{ status: string; message: string }>(
      `/auth/recover?email=${encodeURIComponent(email)}`,
      { method: "POST" }
    ),

  deleteAccount: () =>
    apiFetch<void>("/auth/me", {
      method: "DELETE",
    }),

  // Companies
  listCompanies: (params?: { query?: string; market?: string }) => {
    const qs = new URLSearchParams();
    if (params?.query) qs.set("query", params.query);
    if (params?.market) qs.set("market", params.market);
    const qStr = qs.toString();
    return apiFetch<Company[]>(`/companies/${qStr ? `?${qStr}` : ""}`);
  },

  getCompanyBySymbol: (ticker: string) =>
    apiFetch<CompanyDetail>(`/companies/symbol/${encodeURIComponent(ticker)}`),

  getCompanyById: (id: string) =>
    apiFetch<CompanyDetail>(`/companies/${encodeURIComponent(id)}`),

  // Financials
  getCompanyMetrics: (companyId: string, period?: string) => {
    const qs = period ? `?period=${encodeURIComponent(period)}` : "";
    return apiFetch<FinancialMetric[]>(`/financials/${companyId}/metrics${qs}`);
  },

  getCompanyPeriods: (companyId: string) =>
    apiFetch<string[]>(`/financials/${companyId}/periods`),

  comparePeriods: (
    companyId: string,
    payload: {
      current_period: string;
      previous_period: string;
      comparison_type: string;
      accounting_basis?: string;
    }
  ) =>
    apiFetch<PeriodComparisonResponse>(`/financials/${companyId}/compare`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Documents
  uploadDocument: (formData: FormData) =>
    apiFetch<FinancialDocument>("/documents/upload", {
      method: "POST",
      body: formData,
    }),

  listCompanyDocuments: (companyId: string) =>
    apiFetch<FinancialDocument[]>(`/documents/company/${companyId}`),

  deleteDocument: (documentId: string) =>
    apiFetch<void>(`/documents/${documentId}`, {
      method: "DELETE",
    }),

  getDocumentDownloadUrl: (documentId: string) =>
    `${API_BASE}/documents/${documentId}/download`,

  // AI Research
  askQuestion: (payload: {
    company_id: string;
    question: string;
    session_id?: string;
    document_ids?: string[];
  }) =>
    apiFetch<ResearchAnswer>("/research/ask", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listResearchSessions: () =>
    apiFetch<ResearchSession[]>("/research/sessions"),

  getSessionMessages: (sessionId: string) =>
    apiFetch<ResearchMessage[]>(`/research/sessions/${sessionId}/messages`),

  deleteResearchSession: (sessionId: string) =>
    apiFetch<void>(`/research/sessions/${sessionId}`, {
      method: "DELETE",
    }),

  getInsightsReport: (companyId: string, period?: string) => {
    const qs = period ? `?period=${encodeURIComponent(period)}` : "";
    return apiFetch<AnalysisReport>(`/research/${companyId}/report${qs}`);
  },

  // Watchlist
  getWatchlist: () => apiFetch<WatchlistItem[]>("/watchlist/"),

  addToWatchlist: (payload: {
    company_id: string;
    notes?: string;
    target_price?: number;
  }) =>
    apiFetch<WatchlistItem>("/watchlist/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateWatchlistItem: (
    watchlistId: string,
    payload: { notes?: string; target_price?: number }
  ) =>
    apiFetch<WatchlistItem>(`/watchlist/${watchlistId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  removeFromWatchlist: (idOrCompanyId: string) =>
    apiFetch<void>(`/watchlist/${idOrCompanyId}`, {
      method: "DELETE",
    }),

  // Comparison
  compareCompanies: (companyIds: string[]) =>
    apiFetch<MultiCompanyComparisonResponse>("/comparison/multi", {
      method: "POST",
      body: JSON.stringify({ company_ids: companyIds }),
    }),
};
