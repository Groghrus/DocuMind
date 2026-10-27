# DocuMind — AI-платформа обработки документов и бизнес-запросов

Внутренняя AI-платформа для отделов продаж / закупок / юристов / поддержки:
обработка входящих документов (PDF, DOCX, XLSX, сканы), RAG-поиск по корпоративной базе знаний,
AI-ассистент с function calling, автоматизация процессов через n8n, evaluation через Dify.

Проект создан как pet-проект для освоения стека AI-инженера и демонстрации навыков
в портфолио.

## Стек

- **Backend:** Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, PostgreSQL
- **AI:** OpenAI/Anthropic API, LangChain (или LlamaIndex), embeddings, RAG
- **Vector DB:** Qdrant (Docker)
- **Документы:** PyMuPDF, python-docx, openpyxl, Tesseract/PaddleOCR
- **Оркестрация:** n8n, Dify (оба в Docker)
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind, shadcn/ui
- **Инфра:** Docker Compose, Git, GitHub Actions (CI), Makefile

## Быстрый старт

```bash
cp .env.example .env
# заполнить OPENAI_API_KEY и др.
make up        # поднять все сервисы
make migrate   # применить миграции
make seed      # загрузить тестовые документы
```

Frontend: http://localhost:3000  
Backend API: http://localhost:8000/docs  
n8n: http://localhost:5678  
Dify: http://localhost:3001  
Qdrant: http://localhost:6333/dashboard

## Документация

- [Требования (ТЗ)](docs/REQUIREMENTS.md)
- [Архитектура](docs/ARCHITECTURE.md)
- [План спринтов](docs/SPRINTS.md)
