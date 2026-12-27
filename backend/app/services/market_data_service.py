from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from datetime import datetime

class MarketDataProvider(ABC):
    @abstractmethod
    def search_companies(self, query: str, market: Optional[str] = None) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_company_profile(self, ticker: str) -> Optional[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_financial_statements(self, ticker: str) -> List[Dict[str, Any]]:
        pass

# Curated canonical corporate datasets for India (NSE/BSE) and US (NASDAQ/NYSE)
# Grounded in official public audited filings (NSE, BSE, SEC EDGAR)
CANONICAL_COMPANIES_DATA: List[Dict[str, Any]] = [
    # --- INDIA (NSE/BSE) ---
    {
        "ticker": "RELIANCE.NS",
        "display_symbol": "RELIANCE",
        "name": "Reliance Industries Limited",
        "exchange": "NSE",
        "market": "IN",
        "currency": "INR",
        "sector": "Energy & Conglomerate",
        "industry": "Oil, Retail & Telecom",
        "description": "Reliance Industries Limited is an Indian multinational conglomerate headquartered in Mumbai. Its businesses include energy, petrochemicals, natural gas, retail, telecommunications, mass media, and textiles.",
        "is_demo": False,
        "metrics": [
            # Q3 FY24
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 248160.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Financial Results Q3 FY24, Item 1"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit (EBITDA)", "metric_value": 44678.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Investor Release Q3 FY24 Page 3"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit (PAT)", "metric_value": 19641.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Financial Results Q3 FY24, Item 11"},
            {"metric_name": "eps", "metric_display_name": "Earnings Per Share (EPS)", "metric_value": 25.48, "unit": "Per Share", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Results Q3 FY24 Item 16"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 311743.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 5, "source_reference": "Debt Profile Disclosures Q3 FY24"},
            {"metric_name": "cash_and_equivalents", "metric_display_name": "Cash & Cash Equivalents", "metric_value": 192305.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 5, "source_reference": "Cash & Liquid Assets Q3 FY24"},
            # Q2 FY24 (Previous Quarter)
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 255996.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Financial Results Q2 FY24"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit (EBITDA)", "metric_value": 44867.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Investor Release Q2 FY24"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit (PAT)", "metric_value": 19878.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Financial Results Q2 FY24"},
            {"metric_name": "eps", "metric_display_name": "Earnings Per Share (EPS)", "metric_value": 25.71, "unit": "Per Share", "currency": "INR", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Results Q2 FY24"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 295687.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 5, "source_reference": "Debt Disclosures Q2 FY24"},
            # Q3 FY23 (Same Quarter Last Year)
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 240963.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Results Q3 FY23"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit (EBITDA)", "metric_value": 38460.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Investor Release Q3 FY23"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit (PAT)", "metric_value": 17806.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Results Q3 FY23"},
            {"metric_name": "eps", "metric_display_name": "Earnings Per Share (EPS)", "metric_value": 23.36, "unit": "Per Share", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Unaudited Results Q3 FY23"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 303384.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 5, "source_reference": "Debt Disclosures Q3 FY23"},
        ]
    },
    {
        "ticker": "TCS.NS",
        "display_symbol": "TCS",
        "name": "Tata Consultancy Services Limited",
        "exchange": "NSE",
        "market": "IN",
        "currency": "INR",
        "sector": "Information Technology",
        "industry": "IT Services & Consulting",
        "description": "Tata Consultancy Services is an Indian multinational information technology services and consulting company headquartered in Mumbai. It is a part of the Tata Group and operates in 150 locations across 55 countries.",
        "is_demo": False,
        "metrics": [
            # Q3 FY24
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 60583.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "TCS Q3 FY24 Audited Financial Results Row 1"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit (EBIT)", "metric_value": 15155.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "TCS Press Release Q3 FY24 Segment Operating Margin 25.0%"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit (PAT)", "metric_value": 11058.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "TCS Q3 FY24 Financial Results Item 8"},
            {"metric_name": "eps", "metric_display_name": "Earnings Per Share (EPS)", "metric_value": 30.29, "unit": "Per Share", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "TCS Q3 FY24 Financial Results EPS"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 0.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Debt Free Company Disclosure"},
            {"metric_name": "cash_and_equivalents", "metric_display_name": "Cash & Cash Equivalents", "metric_value": 11847.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Liquid Funds and Cash Balances"},
            # Q3 FY23 (YoY)
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 58229.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "TCS Q3 FY23 Financial Results Row 1"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit (EBIT)", "metric_value": 14284.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "TCS Press Release Q3 FY23"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit (PAT)", "metric_value": 10846.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "TCS Q3 FY23 Financial Results Item 8"},
            {"metric_name": "eps", "metric_display_name": "Earnings Per Share (EPS)", "metric_value": 29.64, "unit": "Per Share", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "TCS Q3 FY23 EPS"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 0.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Debt Free Balance Sheet"},
        ]
    },
    {
        "ticker": "INFY.NS",
        "display_symbol": "INFY",
        "name": "Infosys Limited",
        "exchange": "NSE",
        "market": "IN",
        "currency": "INR",
        "sector": "Information Technology",
        "industry": "IT Services & Software",
        "description": "Infosys Limited is an Indian multinational information technology company providing business consulting, information technology and outsourcing services. It was founded in Pune and is headquartered in Bangalore.",
        "is_demo": False,
        "metrics": [
            # Q3 FY24
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 38821.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "Infosys IFRS Q3 FY24 Financial Statements Page 1"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit", "metric_value": 7961.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Infosys Operating Margin 20.5% Note"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit", "metric_value": 6106.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "Net Profit Attributable to Owners"},
            {"metric_name": "eps", "metric_display_name": "Earnings Per Share (EPS)", "metric_value": 14.76, "unit": "Per Share", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "Basic EPS Q3 FY24"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 0.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 3, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 3, "source_reference": "Zero Borrowings Note 8"},
            # Q3 FY23
            {"metric_name": "revenue", "metric_display_name": "Revenue from Operations", "metric_value": 38318.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "Infosys IFRS Q3 FY23 Results"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Profit", "metric_value": 8242.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "Operating Profit Q3 FY23"},
            {"metric_name": "net_profit", "metric_display_name": "Net Profit", "metric_value": 6586.0, "unit": "Crore", "currency": "INR", "reporting_period": "Q3 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 3, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "Net Profit Attributable Q3 FY23"},
        ]
    },

    # --- UNITED STATES (NYSE/NASDAQ) ---
    {
        "ticker": "AAPL",
        "display_symbol": "AAPL",
        "name": "Apple Inc.",
        "exchange": "NASDAQ",
        "market": "US",
        "currency": "USD",
        "sector": "Consumer Electronics & Services",
        "industry": "Technology Hardware",
        "description": "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories, and sells a variety of related services.",
        "is_demo": False,
        "metrics": [
            # Q1 FY24 (Three months ended Dec 30, 2023)
            {"metric_name": "revenue", "metric_display_name": "Total Net Sales", "metric_value": 119575.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Item 1 Condensed Consolidated Statements of Operations"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Income", "metric_value": 40373.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Item 1 Operating Income"},
            {"metric_name": "net_profit", "metric_display_name": "Net Income", "metric_value": 33916.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Item 1 Net Income"},
            {"metric_name": "eps", "metric_display_name": "Diluted Earnings Per Share", "metric_value": 2.18, "unit": "Per Share", "currency": "USD", "reporting_period": "Q1 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Item 1 Diluted EPS"},
            {"metric_name": "total_debt", "metric_display_name": "Total Term Debt", "metric_value": 108040.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 1, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "SEC Form 10-Q Condensed Consolidated Balance Sheets (Current + Non-current Term Debt)"},
            {"metric_name": "cash_and_equivalents", "metric_display_name": "Cash and Cash Equivalents", "metric_value": 40288.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 1, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "SEC Form 10-Q Cash and Marketable Securities Note"},
            # Q1 FY23 (YoY)
            {"metric_name": "revenue", "metric_display_name": "Total Net Sales", "metric_value": 117154.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Comparative Column Dec 31 2022"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Income", "metric_value": 36016.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Operating Income Q1 FY23"},
            {"metric_name": "net_profit", "metric_display_name": "Net Income", "metric_value": 29998.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Net Income Q1 FY23"},
            {"metric_name": "eps", "metric_display_name": "Diluted Earnings Per Share", "metric_value": 1.88, "unit": "Per Share", "currency": "USD", "reporting_period": "Q1 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 1, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Diluted EPS Q1 FY23"},
            {"metric_name": "total_debt", "metric_display_name": "Total Term Debt", "metric_value": 111110.0, "unit": "Million", "currency": "USD", "reporting_period": "Q1 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 1, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "SEC Form 10-Q Term Debt Q1 FY23"},
        ]
    },
    {
        "ticker": "MSFT",
        "display_symbol": "MSFT",
        "name": "Microsoft Corporation",
        "exchange": "NASDAQ",
        "market": "US",
        "currency": "USD",
        "sector": "Enterprise Software & Cloud",
        "industry": "Software - Infrastructure",
        "description": "Microsoft Corporation produces computer software, consumer electronics, personal computers, and related services, including Azure cloud, Microsoft 365, and LinkedIn.",
        "is_demo": False,
        "metrics": [
            # Q2 FY24 (Quarter ended Dec 31, 2023)
            {"metric_name": "revenue", "metric_display_name": "Total Revenue", "metric_value": 62020.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Income Statements Revenue"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Income", "metric_value": 27032.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Operating Income"},
            {"metric_name": "net_profit", "metric_display_name": "Net Income", "metric_value": 21870.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Net Income"},
            {"metric_name": "eps", "metric_display_name": "Diluted Earnings Per Share", "metric_value": 2.93, "unit": "Per Share", "currency": "USD", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Diluted EPS"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 45432.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 2, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "SEC Form 10-Q Short-term + Long-term Debt"},
            # Q2 FY23 (YoY)
            {"metric_name": "revenue", "metric_display_name": "Total Revenue", "metric_value": 52747.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Comparative Q2 FY23 Revenue"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Income", "metric_value": 20399.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Operating Income Q2 FY23"},
            {"metric_name": "net_profit", "metric_display_name": "Net Income", "metric_value": 16425.0, "unit": "Million", "currency": "USD", "reporting_period": "Q2 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 2, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-Q Net Income Q2 FY23"},
        ]
    },
    {
        "ticker": "NVDA",
        "display_symbol": "NVDA",
        "name": "NVIDIA Corporation",
        "exchange": "NASDAQ",
        "market": "US",
        "currency": "USD",
        "sector": "Semiconductors & AI Hardware",
        "industry": "Semiconductors",
        "description": "NVIDIA Corporation designs graphics processing units (GPUs) for gaming and professional markets, as well as system on a chip units (SoCs) for the mobile computing and automotive market, and is the global leader in AI computing hardware.",
        "is_demo": False,
        "metrics": [
            # Q4 FY24 (Quarter ended Jan 28, 2024)
            {"metric_name": "revenue", "metric_display_name": "Total Revenue", "metric_value": 22103.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Consolidated Statements of Income"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Income", "metric_value": 13615.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Operating Income Q4"},
            {"metric_name": "net_profit", "metric_display_name": "Net Income", "metric_value": 12285.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Net Income Q4"},
            {"metric_name": "eps", "metric_display_name": "Diluted Earnings Per Share", "metric_value": 4.93, "unit": "Per Share", "currency": "USD", "reporting_period": "Q4 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Diluted EPS Q4"},
            {"metric_name": "total_debt", "metric_display_name": "Total Debt", "metric_value": 9709.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY24", "period_type": "Quarterly", "fiscal_year": 2024, "fiscal_quarter": 4, "statement_type": "Balance Sheet", "accounting_basis": "Consolidated", "source_page": 2, "source_reference": "SEC Form 10-K Long-Term Debt Disclosures"},
            # Q4 FY23 (YoY)
            {"metric_name": "revenue", "metric_display_name": "Total Revenue", "metric_value": 6051.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Prior Period Q4 FY23 Revenue"},
            {"metric_name": "operating_profit", "metric_display_name": "Operating Income", "metric_value": 1257.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Operating Income Q4 FY23"},
            {"metric_name": "net_profit", "metric_display_name": "Net Income", "metric_value": 1414.0, "unit": "Million", "currency": "USD", "reporting_period": "Q4 FY23", "period_type": "Quarterly", "fiscal_year": 2023, "fiscal_quarter": 4, "statement_type": "Income Statement", "accounting_basis": "Consolidated", "source_page": 1, "source_reference": "SEC Form 10-K Net Income Q4 FY23"},
        ]
    }
]

class ModularMarketDataProvider(MarketDataProvider):
    def search_companies(self, query: str, market: Optional[str] = None) -> List[Dict[str, Any]]:
        q_clean = query.strip().lower()
        results = []
        for c in CANONICAL_COMPANIES_DATA:
            if market and c["market"].upper() != market.upper():
                continue
            if (
                q_clean in c["ticker"].lower()
                or q_clean in c["display_symbol"].lower()
                or q_clean in c["name"].lower()
                or q_clean in (c.get("sector", "")).lower()
            ):
                results.append(c)
        return results

    def get_company_profile(self, ticker: str) -> Optional[Dict[str, Any]]:
        ticker_clean = ticker.strip().upper()
        for c in CANONICAL_COMPANIES_DATA:
            if c["ticker"].upper() == ticker_clean or c["display_symbol"].upper() == ticker_clean:
                return c
        return None

    def get_financial_statements(self, ticker: str) -> List[Dict[str, Any]]:
        profile = self.get_company_profile(ticker)
        if profile:
            return profile.get("metrics", [])
        return []
