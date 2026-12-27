import pytest
from pathlib import Path
import fitz  # PyMuPDF
from app.services.pdf_extraction_service import PDFExtractionService

def create_sample_financial_pdf(tmp_path: Path) -> Path:
    pdf_path = tmp_path / "sample_financial_results.pdf"
    doc = fitz.open()
    page = doc.new_page()

    # Insert financial report text
    text_content = """
    STOCKSAGE AI TEST CORP LIMITED
    UNAUDITED FINANCIAL RESULTS FOR THE QUARTER ENDED DECEMBER 31, 2023 (Q3 FY24)
    (All amounts in Crore unless otherwise stated)

    Revenue from Operations: 15000.00
    Other Income: 350.00
    Total Income: 15350.00
    Operating Profit: 4200.00
    Finance Costs: 450.00
    Profit Before Tax: 3750.00
    Profit After Tax: 3200.00
    Basic EPS: 12.50
    Total Debt: 8500.00
    Cash and Cash Equivalents: 2100.00

    Management Notes:
    The third quarter of FY24 witnessed strong demand growth of 14% across digital cloud contracts.
    Operating margins improved driven by operational efficiencies. Gross debt decreased by 600 Crore during the period.
    """
    page.insert_text((50, 50), text_content, fontsize=11)
    doc.save(str(pdf_path))
    doc.close()
    return pdf_path

def test_pdf_extraction_with_known_figures(tmp_path):
    pdf_file = create_sample_financial_pdf(tmp_path)
    result = PDFExtractionService.extract_document(pdf_file)

    assert result["page_count"] == 1
    assert "Q3 FY24" in result["reporting_period"]
    assert "Quarterly" in result["document_type"] or "Financial Report" in result["document_type"]

    extracted_metrics = {m["metric_name"]: m["metric_value"] for m in result["metrics"]}
    
    # Verify exact numerical extraction
    assert extracted_metrics.get("revenue") == 15000.0
    assert extracted_metrics.get("net_profit") == 3200.0
    assert extracted_metrics.get("operating_profit") == 4200.0
    assert extracted_metrics.get("eps") == 12.5
    assert extracted_metrics.get("total_debt") == 8500.0

    # Verify chunks and page references
    assert len(result["chunks"]) >= 1
    first_chunk = result["chunks"][0]
    assert first_chunk["page"] == 1
    assert "Revenue from Operations" in first_chunk["content"]
