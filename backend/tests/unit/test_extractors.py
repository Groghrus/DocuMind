import pytest

from app.ai.documents.extractors import validate_file
from app.ai.rag.chunker import chunk_text


def test_validate_file_extension():
    with pytest.raises(ValueError, match="Unsupported"):
        validate_file("script.exe", 100)


def test_validate_file_size():
    with pytest.raises(ValueError, match="too large"):
        validate_file("doc.pdf", 100 * 1024 * 1024)


def test_validate_file_pdf_magic():
    with pytest.raises(ValueError, match="PDF"):
        validate_file("doc.pdf", 10, b"NOT A PDF")
    validate_file("doc.pdf", 8, b"%PDF-1.7")


def test_validate_file_zip_magic():
    with pytest.raises(ValueError, match="ZIP"):
        validate_file("doc.docx", 10, b"plain text")
    validate_file("doc.docx", 4, b"PK\x03\x04")
    validate_file("sheet.xlsx", 4, b"PK\x03\x04")


def test_validate_file_txt_any_content():
    validate_file("notes.txt", 12, "Привет мир".encode("utf-8"))


def test_chunk_text():
    assert chunk_text("") == []
    assert chunk_text("Short text") == ["Short text"]
    long_text = "Sentence one. " * 100
    chunks = chunk_text(long_text, chunk_size=200, overlap=20)
    assert len(chunks) > 1
    assert all(c.strip() for c in chunks)
