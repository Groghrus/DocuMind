# План спринтов — DocuMind

6 спринтов по 1–2 недели. Каждый спринт имеет цель, задачи и критерии готовности (DoD).

---

## Спринт 0 — Подготовка (3–5 дней)

**Цель:** готовая инфраструктура и скелет проекта.

**Задачи:**
- Создать репозиторий, структуру каталогов (см. README).
- Настроить Docker Compose: postgres, qdrant, backend (скелет), frontend (скелет).
- Настроить линтеры/форматтеры: ruff, black, eslint, prettier.
- Настроить GitHub Actions: lint + tests.
- Создать `.env.example`, Makefile.
- Написать README, ARCHITECTURE, REQUIREMENTS.

**DoD:** `docker compose up` поднимает postgres + qdrant + backend (health-check OK) + frontend (страница открывается). CI зелёный.

---

## Спринт 1 — Backend-фундамент и документы (1.5 недели)

**Цель:** загрузка и извлечение текста из документов.

**Задачи:**
- FastAPI-скелет: config (pydantic-settings), logging (structlog), CORS, health-check.
- SQLAlchemy модели: users, documents. Alembic миграции.
- Auth: регистрация/логин, JWT (access+refresh), роли.
- Эндпоинты документов: upload (multipart), list, get, status, delete.
- Валидация файлов (расширение, MIME, размер).
- Extractors: PDF (PyMuPDF), DOCX (python-docx), XLSX (openpyxl).
- OCR для сканов (Tesseract) — опционально, можно отложить.
- Async-обработка документа (BackgroundTasks или Celery-lite через asyncio).
- Статусы: uploaded → extracting → ready/failed.
- Unit-тесты extractors + API (pytest).

**DoD:** можно загрузить PDF/DOCX/XLSX → получить извлечённый текст и статус. Тесты зелёные.

---

## Спринт 2 — Классификация и извлечение полей (1 неделя)

**Цель:** LLM-анализ документов.

**Задачи:**
- Интеграция с LLM API (OpenAI/Anthropic): клиент, ретраи, логирование токенов.
- Промпт классификации документа (doc_type).
- Промпт извлечения полей → Pydantic-схема (structured output).
- Pipeline: extract → classify → extract_fields → status=ready, сохранение в БД.
- Обработка ошибок LLM (timeout, rate limit) → status=failed + error.
- Тесты: мок LLM, проверка схем.

**DoD:** загруженный документ получает doc_type и структурированные поля (контрагент, дата, сумма, предмет). Логи токенов.

---

## Спринт 3 — RAG-ядро (1.5 недели)

**Цель:** поиск по базе знаний с ответами и цитированием.

**Задачи:**
- Chunking (настраиваемый size/overlap).
- Embeddings (OpenAI text-embedding-3-small или локальная).
- Qdrant: коллекция, upsert, search.
- Модели: knowledge_documents, chunks. Миграции.
- Эндпоинты: upload+index документа в базу знаний, search (query → chunks), list.
- RAG-pipeline: embed query → vector search (top-k) → build context → LLM ответ с цитатами.
- Эндпоинт `/api/knowledge/ask` (вопрос → ответ + источники).
- Тесты retrieval + интеграционный тест RAG.

**DoD:** можно загрузить регламент/договор → задать вопрос → получить ответ с указанием источника (документ + чанк).

---

## Спринт 4 — AI-ассистент с function calling (1.5 недели)

**Цель:** чат-ассистент, вызывающий инструменты.

**Задачи:**
- Модели: chat_sessions, chat_messages.
- Эндпоинты: create session, list, get messages, send message (SSE stream).
- Ассистент: LLM с tools (search_knowledge_base, search_user_documents, extract_document_fields, create_task, send_notification).
- Цикл function calling: LLM → tool call → выполнение → результат → LLM → финальный ответ.
- Стриминг SSE.
- История диалога (последние N сообщений в контексте).
- Тесты tools.

**DoD:** в чате можно задать вопрос по документам, попросить извлечь поля, создать задачу — ассистент вызывает tools и отвечает. Стриминг работает.

---

## Спринт 5 — n8n + Dify + задачи (1.5 недели)

**Цель:** автоматизация и evaluation.

**Задачи:**
- n8n: поднять сервис, создать workflow «документ готов → уведомление в Telegram».
- n8n: workflow «новый документ по email/webhook → обработка → уведомление».
- Backend webhook-эндпоинты для n8n.
- Модель tasks, эндпоинты CRUD.
- Интеграция create_task в ассистент.
- Dify: поднять сервис, создать приложение-агент, загрузить тест-кейсы (≥ 20).
- Dify: запуск evaluation, сбор метрик (точность, источники, latency).
- Эндпоинт `/api/admin/metrics`.

**DoD:** n8n-workflow реально шлёт уведомление; Dify evaluation-набор запускается и показывает метрики; задачи создаются из чата.

---

## Спринт 6 — Frontend + роли + полировка (2 недели)

**Цель:** готовый web-интерфейс и финальная полировка.

**Задачи:**
- Next.js: страницы login/register, dashboard, documents, knowledge, chat, tasks.
- Загрузка файлов (drag&drop), прогресс, статус.
- Чат-интерфейс со стримингом, отображение источников.
- Дашборд метрик (admin).
- Роли: скрытие admin-страниц для user.
- Обработка ошибок, loading-состояния, пустые состояния.
- Документация: README с демо, архитектурная схема, скриншоты/видео.
- Финальные тесты, линт, CI.

**DoD:** полный пользовательский сценарий работает через UI; демо-видео записано; репозиторий готов к показу.

---

## После MVP (backlog)

- OCR для сканов (PaddleOCR).
- Hybrid search (BM25 + vector).
- Reranking (cross-encoder).
- Multi-tenancy.
- Локальные модели (Ollama).
- MinIO для файлов.
- Prometheus/Grafana метрики.
- Экспорт отчётов.
