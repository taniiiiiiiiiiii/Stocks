import uuid
from sqlalchemy.orm import Session
from app.models.company import Company
from app.models.financial import FinancialMetric
from app.services.market_data_service import CANONICAL_COMPANIES_DATA

def seed_canonical_companies(db: Session):
    """
    Seeds canonical Indian and US companies along with verified financial metrics.
    Ensures zero-config exploration out of the box.
    """
    for comp_data in CANONICAL_COMPANIES_DATA:
        existing_company = db.query(Company).filter(Company.ticker == comp_data["ticker"]).first()

        if not existing_company:
            company = Company(
                id=str(uuid.uuid4()),
                name=comp_data["name"],
                ticker=comp_data["ticker"],
                display_symbol=comp_data["display_symbol"],
                exchange=comp_data["exchange"],
                market=comp_data["market"],
                currency=comp_data["currency"],
                sector=comp_data.get("sector"),
                industry=comp_data.get("industry"),
                description=comp_data.get("description"),
                is_demo=comp_data.get("is_demo", False),
            )
            db.add(company)
            db.flush()
            company_id = company.id
        else:
            company_id = existing_company.id

        # Seed metrics if not already present
        for m in comp_data.get("metrics", []):
            existing_metric = db.query(FinancialMetric).filter(
                FinancialMetric.company_id == company_id,
                FinancialMetric.metric_name == m["metric_name"],
                FinancialMetric.reporting_period == m["reporting_period"]
            ).first()

            if not existing_metric:
                metric = FinancialMetric(
                    id=str(uuid.uuid4()),
                    company_id=company_id,
                    document_id=None,
                    metric_name=m["metric_name"],
                    metric_display_name=m["metric_display_name"],
                    metric_value=m["metric_value"],
                    unit=m["unit"],
                    currency=m["currency"],
                    reporting_period=m["reporting_period"],
                    period_type=m["period_type"],
                    fiscal_year=m.get("fiscal_year"),
                    fiscal_quarter=m.get("fiscal_quarter"),
                    statement_type=m["statement_type"],
                    accounting_basis=m.get("accounting_basis", "Consolidated"),
                    source_page=m.get("source_page"),
                    source_reference=m.get("source_reference"),
                )
                db.add(metric)

    db.commit()
