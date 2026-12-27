import os
import uuid
import hashlib
import json
from pathlib import Path
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.company import Company
from app.models.document import FinancialDocument
from app.models.financial import FinancialMetric
from app.schemas.document import DocumentResponse, DocumentDetailResponse
from app.services.auth_service import get_current_user
from app.services.pdf_extraction_service import PDFExtractionService
from app.config import settings

router = APIRouter(prefix="/documents", tags=["Financial Documents"])

@router.post("/upload", response_model=DocumentDetailResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    company_id: str = Form(...),
    document_type: str = Form("Quarterly Results"),
    reporting_period: str = Form(None),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    ext = Path(file.filename or "").suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Only PDF documents (.pdf) are permitted."
        )

    content = await file.read()
    file_size = len(content)
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if file_size > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    if file_size == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty."
        )

    file_hash = hashlib.sha256(content).hexdigest()
    user_doc_dir = settings.DOCUMENTS_DIR / current_user.id
    user_doc_dir.mkdir(parents=True, exist_ok=True)

    doc_id = str(uuid.uuid4())
    safe_filename = f"{doc_id}_{re_clean_filename(file.filename)}"
    storage_path = user_doc_dir / safe_filename

    with open(storage_path, "wb") as f:
        f.write(content)

    document = FinancialDocument(
        id=doc_id,
        user_id=current_user.id,
        company_id=company.id,
        filename=file.filename or "uploaded_filing.pdf",
        storage_path=str(storage_path),
        file_size_bytes=file_size,
        file_hash=file_hash,
        reporting_period=reporting_period,
        document_type=document_type,
        processing_status="Processing",
        page_count=0
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    try:
        extraction_result = PDFExtractionService.extract_document(storage_path)
        
        document.page_count = extraction_result["page_count"]
        document.reporting_period = reporting_period or extraction_result["reporting_period"]
        document.document_type = document_type or extraction_result["document_type"]
        document.extracted_text = extraction_result["extracted_text"]
        document.extracted_tables_json = json.dumps(extraction_result["tables"])
        document.processing_status = "Completed"

        for m in extraction_result["metrics"]:
            metric = FinancialMetric(
                id=str(uuid.uuid4()),
                company_id=company.id,
                document_id=document.id,
                metric_name=m["metric_name"],
                metric_display_name=m["metric_display_name"],
                metric_value=m["metric_value"],
                unit="Crore" if company.currency == "INR" else "Million",
                currency=company.currency,
                reporting_period=document.reporting_period or "Extracted",
                period_type="Quarterly" if "Q" in (document.reporting_period or "") else "Annual",
                statement_type="Income Statement",
                accounting_basis="Consolidated",
                source_page=m.get("source_page"),
                source_reference=m.get("source_reference"),
            )
            db.add(metric)

        db.commit()
        db.refresh(document)

        tables = extraction_result["tables"]
        return DocumentDetailResponse(
            id=document.id,
            user_id=document.user_id,
            company_id=document.company_id,
            filename=document.filename,
            file_size_bytes=document.file_size_bytes,
            reporting_period=document.reporting_period,
            document_type=document.document_type,
            processing_status=document.processing_status,
            page_count=document.page_count,
            extracted_text_snippet=(document.extracted_text or "")[:400],
            table_count=len(tables),
            created_at=document.created_at
        )
    except Exception as e:
        document.processing_status = "Failed"
        document.error_message = str(e)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"PDF extraction failed: {str(e)}"
        )

def re_clean_filename(name: str) -> str:
    import re
    return re.sub(r'[^a-zA-Z0-9_.-]', '_', name or "document.pdf")

@router.get("/company/{company_id}", response_model=List[DocumentResponse])
def list_company_documents(
    company_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(FinancialDocument).filter(
        FinancialDocument.company_id == company_id,
        FinancialDocument.user_id == current_user.id
    ).order_by(FinancialDocument.created_at.desc()).all()

@router.get("/{document_id}", response_model=DocumentDetailResponse)
def get_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(FinancialDocument).filter(
        FinancialDocument.id == document_id,
        FinancialDocument.user_id == current_user.id
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or access denied")

    tables = []
    if doc.extracted_tables_json:
        try:
            tables = json.loads(doc.extracted_tables_json)
        except Exception:
            pass

    return DocumentDetailResponse(
        id=doc.id,
        user_id=doc.user_id,
        company_id=doc.company_id,
        filename=doc.filename,
        file_size_bytes=doc.file_size_bytes,
        reporting_period=doc.reporting_period,
        document_type=doc.document_type,
        processing_status=doc.processing_status,
        page_count=doc.page_count,
        error_message=doc.error_message,
        extracted_text_snippet=(doc.extracted_text or "")[:500],
        table_count=len(tables),
        created_at=doc.created_at
    )

@router.get("/{document_id}/download")
def download_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(FinancialDocument).filter(
        FinancialDocument.id == document_id,
        FinancialDocument.user_id == current_user.id
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or access denied")

    path = Path(doc.storage_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="File on disk not found")

    return FileResponse(
        path=str(path),
        filename=doc.filename,
        media_type="application/pdf"
    )

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(FinancialDocument).filter(
        FinancialDocument.id == document_id,
        FinancialDocument.user_id == current_user.id
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or access denied")

    try:
        p = Path(doc.storage_path)
        if p.exists():
            p.unlink()
    except Exception:
        pass

    db.delete(doc)
    db.commit()
    return None
