import os
import tempfile
import uuid
from pathlib import Path

import fitz  # PyMuPDF
from docx import Document as DocxDocument
from openpyxl import load_workbook

from app.core.config import settings


ALLOWED_EXTENSIONS = {".pdf", ".docx", ".xlsx", ".txt", ".png", ".jpg", ".jpeg"}
MAX_FILE_SIZE = settings.max_file_size_mb * 1024 * 1024


def validate_file(filename: str, size: int, content: bytes | None = None) -> None:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {ext}")
    if size > MAX_FILE_SIZE:
        raise ValueError(f"File too large: {size} bytes (max {MAX_FILE_SIZE})")
    if content:
        if ext == ".pdf" and not content.startswith(b"%PDF-"):
            raise ValueError("Invalid PDF file (missing %PDF header)")
        if ext in (".docx", ".xlsx") and not content.startswith(b"PK\x03\x04"):
            raise ValueError(f"Invalid {ext} file (expected ZIP container)")


def extract_pdf(path: str) -> str:
    doc = fitz.open(path)
    parts = []
    for page in doc:
        parts.append(page.get_text())
    doc.close()
    return "\n".join(parts).strip()


def extract_docx(path: str) -> str:
    doc = DocxDocument(path)
    return "\n".join(p.text for p in doc.paragraphs).strip()


def extract_xlsx(path: str) -> str:
    wb = load_workbook(path, data_only=True)
    parts = []
    for ws in wb.worksheets:
        for row in ws.iter_rows(values_only=True):
            cells = [str(c) for c in row if c is not None]
            if cells:
                parts.append(" | ".join(cells))
    return "\n".join(parts).strip()


def extract_txt(path: str) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read().strip()


def extract_text(path: str) -> str:
    ext = Path(path).suffix.lower()
    if ext == ".pdf":
        return extract_pdf(path)
    if ext == ".docx":
        return extract_docx(path)
    if ext == ".xlsx":
        return extract_xlsx(path)
    if ext == ".txt":
        return extract_txt(path)
    raise ValueError(f"No extractor for {ext}")


def save_upload(content: bytes, filename: str) -> str:
    if os.environ.get("VERCEL") == "1":
        # Vercel has a read-only filesystem except for /tmp
        upload_dir = Path(tempfile.gettempdir()) / "documind_uploads"
    else:
        upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    unique = f"{uuid.uuid4().hex}_{filename}"
    path = upload_dir / unique
    path.write_bytes(content)
    return str(path)
