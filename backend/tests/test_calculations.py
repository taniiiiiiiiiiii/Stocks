import pytest
from app.services.financial_calc_engine import calculate_percentage_change, compute_margin, FinancialCalculationEngine

def test_standard_percentage_growth():
    # 100 to 120 -> +20%
    pct, direction, note = calculate_percentage_change(120.0, 100.0)
    assert pct == 20.0
    assert direction == "up"
    assert note is None

def test_percentage_decline():
    # 100 to 80 -> -20%
    pct, direction, note = calculate_percentage_change(80.0, 100.0)
    assert pct == -20.0
    assert direction == "down"
    assert note is None

def test_zero_denominator_edge_cases():
    # Zero baseline to positive
    pct, direction, note = calculate_percentage_change(50.0, 0.0)
    assert pct is None
    assert direction == "up"
    assert "infinite percentage change" in note

    # Zero baseline to negative
    pct, direction, note = calculate_percentage_change(-30.0, 0.0)
    assert pct is None
    assert direction == "down"
    assert "Turned negative" in note

    # Zero baseline to zero
    pct, direction, note = calculate_percentage_change(0.0, 0.0)
    assert pct == 0.0
    assert direction == "flat"

def test_negative_baseline_handling():
    # Loss narrowed: -100 to -40
    pct, direction, note = calculate_percentage_change(-40.0, -100.0)
    assert pct == 60.0
    assert direction == "up"
    assert "Loss narrowed" in note

    # Swing to profit: -100 to +50
    pct, direction, note = calculate_percentage_change(50.0, -100.0)
    assert pct == 150.0
    assert direction == "up"
    assert "Swung to positive" in note

def test_missing_values_handling():
    pct, direction, note = calculate_percentage_change(None, 100.0)
    assert pct is None
    assert direction == "not_computable"

    pct, direction, note = calculate_percentage_change(100.0, None)
    assert pct is None
    assert direction == "not_computable"

def test_margin_computation():
    # Operating profit 25, Revenue 100 -> 25%
    margin = compute_margin(25.0, 100.0)
    assert margin == 25.0

    # Zero revenue
    margin = compute_margin(25.0, 0.0)
    assert margin is None

    # None values
    margin = compute_margin(None, 100.0)
    assert margin is None

def test_deterministic_period_comparison_engine():
    curr_metrics = {
        "revenue": 1200.0,
        "operating_profit": 300.0,
        "net_profit": 200.0,
        "total_debt": 150.0,
    }
    prev_metrics = {
        "revenue": 1000.0,
        "operating_profit": 250.0,
        "net_profit": 180.0,
        "total_debt": 200.0,
    }
    curr_meta = {"currency": "INR", "unit": "Crore", "accounting_basis": "Consolidated", "period_type": "Quarterly"}
    prev_meta = {"currency": "INR", "unit": "Crore", "accounting_basis": "Consolidated", "period_type": "Quarterly"}

    res = FinancialCalculationEngine.compare_periods(
        company_id="comp-1",
        company_name="Test Corp",
        ticker="TEST.NS",
        current_period="Q3 FY24",
        previous_period="Q3 FY23",
        current_metrics=curr_metrics,
        previous_metrics=prev_metrics,
        current_meta=curr_meta,
        previous_meta=prev_meta,
        comparison_type="YoY"
    )

    assert res.is_compatible is True
    assert len(res.warnings) == 0

    metric_map = {m.metric_name: m for m in res.metrics}
    
    # Revenue: ((1200 - 1000) / 1000) * 100 = +20%
    assert metric_map["revenue"].percentage_change == 20.0
    assert metric_map["revenue"].absolute_change == 200.0
    assert metric_map["revenue"].direction == "up"

    # Debt: ((150 - 200) / 200) * 100 = -25%
    assert metric_map["total_debt"].percentage_change == -25.0
    assert metric_map["total_debt"].absolute_change == -50.0
    assert metric_map["total_debt"].direction == "down"

def test_compatibility_warning_on_currency_or_basis_mismatch():
    curr_meta = {"currency": "INR", "accounting_basis": "Standalone", "period_type": "Quarterly"}
    prev_meta = {"currency": "USD", "accounting_basis": "Consolidated", "period_type": "Annual"}

    res = FinancialCalculationEngine.compare_periods(
        company_id="comp-2",
        company_name="Global Corp",
        ticker="GLOB",
        current_period="Q3 FY24",
        previous_period="FY23",
        current_metrics={"revenue": 100.0},
        previous_metrics={"revenue": 90.0},
        current_meta=curr_meta,
        previous_meta=prev_meta
    )

    assert res.is_compatible is False
    assert any("Currency mismatch" in w for w in res.warnings)
    assert any("Accounting basis mismatch" in w for w in res.warnings)
    assert any("Period frequency mismatch" in w for w in res.warnings)
