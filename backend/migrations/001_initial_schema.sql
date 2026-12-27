-- StockSage AI Database Schema Migration
-- Compatible with PostgreSQL 15+ and Supabase

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    preferred_market VARCHAR(20) DEFAULT 'IN',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 3. Companies Table (Public reference data)
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    ticker VARCHAR(50) UNIQUE NOT NULL,
    display_symbol VARCHAR(50) NOT NULL,
    exchange VARCHAR(50) NOT NULL,
    market VARCHAR(20) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    sector VARCHAR(100),
    industry VARCHAR(100),
    description TEXT,
    is_demo BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_companies_ticker ON companies(ticker);
CREATE INDEX IF NOT EXISTS idx_companies_market ON companies(market);
CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);

-- 4. Financial Documents Table (User isolated)
CREATE TABLE IF NOT EXISTS financial_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    file_hash VARCHAR(64),
    reporting_period VARCHAR(50),
    document_type VARCHAR(50) NOT NULL,
    processing_status VARCHAR(50) DEFAULT 'Uploaded',
    page_count INTEGER DEFAULT 0,
    extracted_text TEXT,
    extracted_tables_json TEXT,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_documents_user ON financial_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_company ON financial_documents(company_id);

-- 5. Financial Metrics Table
CREATE TABLE IF NOT EXISTS financial_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    document_id UUID REFERENCES financial_documents(id) ON DELETE SET NULL,
    metric_name VARCHAR(100) NOT NULL,
    metric_display_name VARCHAR(150) NOT NULL,
    metric_value DOUBLE PRECISION NOT NULL,
    unit VARCHAR(50) DEFAULT 'Crore',
    currency VARCHAR(10) NOT NULL,
    reporting_period VARCHAR(50) NOT NULL,
    period_type VARCHAR(20) NOT NULL,
    fiscal_year INTEGER,
    fiscal_quarter INTEGER,
    statement_type VARCHAR(50) NOT NULL,
    accounting_basis VARCHAR(30) DEFAULT 'Consolidated',
    source_page INTEGER,
    source_reference VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_metrics_company_period ON financial_metrics(company_id, reporting_period);
CREATE INDEX IF NOT EXISTS idx_metrics_name ON financial_metrics(metric_name);

-- 6. Research Sessions Table (User isolated)
CREATE TABLE IF NOT EXISTS research_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON research_sessions(user_id);

-- 7. Research Messages Table
CREATE TABLE IF NOT EXISTS research_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES research_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    citations_json TEXT,
    facts_json TEXT,
    interpretations_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_session ON research_messages(session_id);

-- 8. Watchlists Table (User isolated)
CREATE TABLE IF NOT EXISTS watchlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    notes TEXT,
    target_price DOUBLE PRECISION,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_user_company_watchlist UNIQUE (user_id, company_id)
);

CREATE INDEX IF NOT EXISTS idx_watchlists_user ON watchlists(user_id);

-- 9. Analysis Reports Table
CREATE TABLE IF NOT EXISTS analysis_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    document_id UUID REFERENCES financial_documents(id) ON DELETE SET NULL,
    reporting_period VARCHAR(50),
    analysis_json TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_user_comp ON analysis_reports(user_id, company_id);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES FOR SUPABASE
-- ==========================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_reports ENABLE ROW LEVEL SECURITY;

-- Companies & Metrics are globally readable
CREATE POLICY "Public read access for companies" ON companies FOR SELECT USING (true);
CREATE POLICY "Public read access for financial metrics" ON financial_metrics FOR SELECT USING (true);

-- User-isolated policies (auth.uid() represents Supabase authenticated user ID)
CREATE POLICY "Users can manage their own profile" ON users
    FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can only access their own documents" ON financial_documents
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own research sessions" ON research_sessions
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access messages in their sessions" ON research_messages
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM research_sessions
            WHERE research_sessions.id = research_messages.session_id
            AND research_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can only access their own watchlists" ON watchlists
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only access their own analysis reports" ON analysis_reports
    FOR ALL USING (auth.uid() = user_id);
