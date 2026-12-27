from typing import Optional, Dict, Any, List, Tuple
from app.schemas.financial import MetricDelta, PeriodComparisonResponse

def calculate_percentage_change(current: Optional[float], previous: Optional[float]) -> Tuple[Optional[float], str, Optional[str]]:
    """
    Computes percentage change using:
    Percentage Change = ((Current - Previous) / abs(Previous)) * 100
    
    Handles:
    - Missing values -> None, 'not_computable', 'Missing historical or current metric'
    - Zero denominator -> None, 'not_computable', 'Baseline value is zero (division undefined)'
    - Negative denominator -> calculates mathematical change but notes negative baseline to prevent misinterpretation
    """
    if current is None or previous is None:
        return None, "not_computable", "Incomplete metric data for comparison"

    if previous == 0:
        if current > 0:
            return None, "up", "Grew from zero baseline (infinite percentage change)"
        elif current < 0:
            return None, "down", "Turned negative from zero baseline"
        else:
            return 0.0, "flat", "Unchanged at zero"

    diff = current - previous
    pct = (diff / abs(previous)) * 100.0

    note = None
    if previous < 0 and current > 0:
        direction = "up"
        note = f"Swung to positive (+{current}) from loss ({previous}). Standard % calculation can be misleading."
    elif previous < 0 and current < 0:
        if current > previous:
            direction = "up"
            note = f"Loss narrowed from {previous} to {current}."
        else:
            direction = "down"
            note = f"Loss widened from {previous} to {current}."
    else:
        if diff > 0.0001:
            direction = "up"
        elif diff < -0.0001:
            direction = "down"
        else:
            direction = "flat"

    return round(pct, 2), direction, note

def compute_margin(numerator: Optional[float], revenue: Optional[float]) -> Optional[float]:
    """Computes margin as percentage: (Numerator / Revenue) * 100"""
    if numerator is None or revenue is None or revenue == 0:
        return None
    return round((numerator / revenue) * 100.0, 2)

class FinancialCalculationEngine:
    @staticmethod
    def compare_periods(
        company_id: str,
        company_name: str,
        ticker: str,
        current_period: str,
        previous_period: str,
        current_metrics: Dict[str, float],
        previous_metrics: Dict[str, float],
        current_meta: Dict[str, Any],
        previous_meta: Dict[str, Any],
        comparison_type: str = "YoY"
    ) -> PeriodComparisonResponse:
        """
        Deterministic comparison engine comparing two reporting periods.
        """
        warnings: List[str] = []
        is_compatible = True

        # Check currency match
        curr_curr = current_meta.get("currency")
        prev_curr = previous_meta.get("currency")
        if curr_curr and prev_curr and curr_curr != prev_curr:
            is_compatible = False
            warnings.append(f"Currency mismatch detected: Current is {curr_curr}, Previous is {prev_curr}. Comparisons may be distorted.")

        # Check accounting basis match
        curr_basis = current_meta.get("accounting_basis", "Consolidated")
        prev_basis = previous_meta.get("accounting_basis", "Consolidated")
        if curr_basis != prev_basis:
            warnings.append(f"Accounting basis mismatch: Current is {curr_basis}, whereas Previous is {prev_basis}. Standalone vs Consolidated cannot be directly compared without adjustment.")

        # Check statement period compatibility
        curr_period_type = current_meta.get("period_type", "Quarterly")
        prev_period_type = previous_meta.get("period_type", "Quarterly")
        if curr_period_type != prev_period_type:
            warnings.append(f"Period frequency mismatch: Current is {curr_period_type}, Previous is {prev_period_type}. Do not compare a quarter directly to an annual filing.")

        # Standard financial metrics to compare
        metrics_definitions = [
            ("revenue", "Revenue from Operations"),
            ("operating_profit", "Operating Profit (EBITDA/EBIT)"),
            ("net_profit", "Net Profit (PAT)"),
            ("operating_margin", "Operating Margin (%)"),
            ("net_margin", "Net Profit Margin (%)"),
            ("eps", "Earnings Per Share (EPS)"),
            ("total_debt", "Total Debt / Borrowings"),
            ("total_assets", "Total Assets"),
            ("total_liabilities", "Total Liabilities"),
            ("cash_and_equivalents", "Cash & Cash Equivalents"),
            ("operating_cash_flow", "Cash Flow from Operations"),
        ]

        # Calculate margins dynamically if not already provided
        curr_rev = current_metrics.get("revenue")
        prev_rev = previous_metrics.get("revenue")

        if "operating_margin" not in current_metrics and curr_rev and "operating_profit" in current_metrics:
            current_metrics["operating_margin"] = compute_margin(current_metrics["operating_profit"], curr_rev)
        if "operating_margin" not in previous_metrics and prev_rev and "operating_profit" in previous_metrics:
            previous_metrics["operating_margin"] = compute_margin(previous_metrics["operating_profit"], prev_rev)

        if "net_margin" not in current_metrics and curr_rev and "net_profit" in current_metrics:
            current_metrics["net_margin"] = compute_margin(current_metrics["net_profit"], curr_rev)
        if "net_margin" not in previous_metrics and prev_rev and "net_profit" in previous_metrics:
            previous_metrics["net_margin"] = compute_margin(previous_metrics["net_profit"], prev_rev)

        delta_items: List[MetricDelta] = []
        for key, display_name in metrics_definitions:
            c_val = current_metrics.get(key)
            p_val = previous_metrics.get(key)

            unit = "%" if "margin" in key else current_meta.get("unit", "Crore")
            currency = "%" if "margin" in key else (curr_curr or "INR")

            if c_val is None and p_val is None:
                continue

            abs_change = None
            if c_val is not None and p_val is not None:
                abs_change = round(c_val - p_val, 2)

            pct_change, direction, note = calculate_percentage_change(c_val, p_val)

            delta_items.append(
                MetricDelta(
                    metric_name=key,
                    metric_display_name=display_name,
                    current_value=round(c_val, 2) if c_val is not None else None,
                    previous_value=round(p_val, 2) if p_val is not None else None,
                    unit=unit,
                    currency=currency,
                    absolute_change=abs_change,
                    percentage_change=pct_change,
                    direction=direction,
                    notes=note,
                )
            )

        return PeriodComparisonResponse(
            company_id=company_id,
            company_name=company_name,
            ticker=ticker,
            comparison_type=comparison_type,
            current_period=current_period,
            previous_period=previous_period,
            accounting_basis=curr_basis,
            currency=curr_curr or "INR",
            is_compatible=is_compatible,
            warnings=warnings,
            metrics=delta_items,
        )
