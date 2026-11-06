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

## Быстрый старт (локально, без Docker)

### В один клик (Windows)
Двойной клик по `scripts/start.bat` в корне проекта — запустит бэкенд и фронтенд в отдельных окнах.  
Остановить: `scripts/stop.bat` или закрыть окна.

### Предварительно (один раз)

```powershell
# Бэкенд
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

# БД (PostgreSQL должен быть запущен)
python ..\scripts\setup_db.py
alembic upgrade head
backend\.venv\Scripts\python ..\scripts\seed.py   # загрузить тестовые данные (опционально)

# Фронтенд
cd ..\frontend
npm install
```

### Запуск бэкенда
```powershell
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```
API: http://localhost:8000/docs  
Health: http://localhost:8000/api/health

### Запуск фронтенда (порт 3002, т.к. 3000/3001 могут быть заняты)
```powershell
cd frontend
$env:PORT=3002
$env:NEXT_PUBLIC_API_URL="http://localhost:8000"
npm run dev
```
Фронтенд: http://localhost:3002

### Если нужно изменить порты
В `.env`:
```
BACKEND_PORT=8000
FRONTEND_PORT=3002
```
И запускать бэкенд с `--port 8000`, фронтенд с `$env:PORT=3002`.

### Docker (альтернатива)
```bash
cp .env.example .env
# заполнить OPENAI_API_KEY и др.
make up        # поднять все сервисы (требует make и Docker)
make migrate   # применить миграции
```
Сервисы: frontend :3000, backend :8000, n8n :5678, qdrant :6333
```

## Документация

- [Требования (ТЗ)](docs/REQUIREMENTS.md)
- [Архитектура](docs/ARCHITECTURE.md)
- [План спринтов](docs/SPRINTS.md)
