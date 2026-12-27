export interface User {
  id: string;
  email: string;
  full_name?: string | null;
  preferred_market: string;
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Company {
  id: string;
  name: string;
  ticker: string;
  display_symbol: string;
  exchange: string;
  market: string;
  currency: string;
  sector?: string | null;
  industry?: string | null;
  description?: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface CompanyDetail extends Company {
  latest_period?: string | null;
  document_count: number;
  in_watchlist: boolean;
}

export interface FinancialMetric {
  id: string;
  company_id: string;
  document_id?: string | null;
  metric_name: string;
  metric_display_name: string;
  metric_value: number;
  unit: string;
  currency: string;
  reporting_period: string;
  period_type: string;
  fiscal_year?: number | null;
  fiscal_quarter?: number | null;
  statement_type: string;
  accounting_basis: string;
  source_page?: number | null;
  source_reference?: string | null;
  created_at: string;
}

export interface MetricDelta {
  metric_name: string;
  metric_display_name: string;
  current_value?: number | null;
  previous_value?: number | null;
  unit: string;
  currency: string;
  absolute_change?: number | null;
  percentage_change?: number | null;
  direction: "up" | "down" | "flat" | "not_computable";
  notes?: string | null;
}

export interface PeriodComparisonResponse {
  company_id: string;
  company_name: string;
  ticker: string;
  comparison_type: string;
  current_period: string;
  previous_period: string;
  accounting_basis: string;
  currency: string;
  is_compatible: boolean;
  warnings: string[];
  metrics: MetricDelta[];
}

export interface FinancialDocument {
  id: string;
  user_id: string;
  company_id: string;
  filename: string;
  file_size_bytes: number;
  reporting_period?: string | null;
  document_type: string;
  processing_status: string;
  page_count: number;
  error_message?: string | null;
  created_at: string;
  extracted_text_snippet?: string | null;
  table_count?: number;
}

export interface CitationItem {
  document_id?: string | null;
  document_name?: string | null;
  page?: number | null;
  reporting_period?: string | null;
  source_excerpt: string;
  verified: boolean;
}

export interface ResearchAnswer {
  session_id: string;
  message_id: string;
  role: string;
  summary: string;
  facts: string[];
  interpretations: string[];
  positive_observations: string[];
  potential_concerns: string[];
  missing_information: string[];
  citations: CitationItem[];
  uncertainty_notes?: string | null;
  created_at: string;
}

export interface ResearchSession {
  id: string;
  user_id: string;
  company_id: string;
  company_name?: string | null;
  company_ticker?: string | null;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ResearchMessage {
  id: string;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  citations: CitationItem[];
  facts: string[];
  interpretations: string[];
  created_at: string;
}

export interface AnalysisReport {
  id: string;
  company_id: string;
  reporting_period?: string | null;
  overview: string;
  revenue_performance: string;
  profitability_changes: string;
  debt_and_liquidity: string;
  cash_flow_observations: string;
  positive_developments: string[];
  potential_concerns: string[];
  changes_from_previous_periods: string[];
  missing_or_inconsistent_info: string[];
  sources_used: CitationItem[];
  disclaimer: string;
  created_at: string;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  company_id: string;
  company: Company;
  notes?: string | null;
  target_price?: number | null;
  created_at: string;
  updated_at: string;
}

export interface CompanyComparisonColumn {
  company_id: string;
  company_name: string;
  ticker: string;
  exchange: string;
  market: string;
  currency: string;
  sector?: string | null;
  reporting_period?: string | null;
  accounting_basis: string;
  metrics: Record<string, number | null>;
  unit: string;
}

export interface MultiCompanyComparisonResponse {
  is_compatible: boolean;
  currencies_match: boolean;
  warnings: string[];
  companies: CompanyComparisonColumn[];
}
