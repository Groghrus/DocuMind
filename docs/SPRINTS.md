# План спринтов — DocuMind

Статусы: ✅ Done · 🔄 In Progress · ⏳ Pending

---

## Спринт 0 — Подготовка ✅

- [x] Создать репозиторий, структуру каталогов
- [x] Настроить Docker Compose: postgres, qdrant, backend, frontend
- [x] Настроить линтеры/форматтеры
- [x] Настроить GitHub Actions: lint + tests
- [x] Создать `.env.example`, Makefile
- [x] Написать README, ARCHITECTURE, REQUIREMENTS

---

## Спринт 1 — Backend-фундамент и документы ✅

- [x] FastAPI-скелет: config, logging, CORS, health-check
- [x] SQLAlchemy модели: users, documents. Alembic миграции
- [x] Auth: регистрация/логин, JWT, роли
- [x] Эндпоинты документов: upload, list, get, status, delete
- [x] Валидация файлов (расширение, MIME, размер)
- [x] Extractors: PDF (PyMuPDF), DOCX (python-docx), XLSX (openpyxl)
- [x] Async-обработка документа + статусы
- [x] Unit-тесты (базовые)

---

## Спринт 2 — Классификация и извлечение полей ✅

- [x] Интеграция с LLM API (OpenAI-compatible, Groq)
- [x] Промпт классификации документа (doc_type)
- [x] Промпт извлечения полей → Pydantic-схема
- [x] Pipeline: extract → classify → extract_fields → ready
- [x] Обработка ошибок LLM
- [x] Логирование токенов
- [x] Тесты (ручные, через API)

---

## Спринт 3 — RAG-ядро ✅

- [x] Модели: knowledge_documents, chunks. Миграции
- [x] Chunking (настраиваемый size/overlap)
- [x] Embeddings (OpenAI / локальные через sentence-transformers)
- [x] Vector DB: Chroma (in-process) / Qdrant (абстракция + фабрика)
- [x] Эндпоинты: upload+index, search, ask
- [x] RAG-pipeline: embed query → vector search → LLM ответ с цитатами
- [x] Тесты retrieval + интеграционный тест RAG

---

## Спринт 4 — AI-ассистент с function calling ✅

- [x] Модели: chat_sessions, chat_messages. Миграции
- [x] Эндпоинты: create session, list, get messages, send (SSE)
- [x] Ассистент: LLM с tools
- [x] Цикл function calling
- [x] Стриминг SSE
- [x] История диалога
- [x] Тесты tools

---

## Спринт 5 — n8n + Dify + задачи ✅

- [x] Модель tasks, CRUD эндпоинты
- [x] Интеграция create_task в ассистент
- [x] Backend webhook-эндпоинты для n8n
- [x] n8n_service (условный вызов через USE_N8N флаг)
- [x] Dify_service (заглушка через USE_DIFY флаг)
- [x] Dify: приложение (Knowledge Retrieval + Chatbot) + база знаний (HQ-Гибрид) настроены
- [x] Интеграция DocuMind ↔ Dify (webhook/test) 
- [x] n8n: workflow «документ готов → уведомление» (настройка в UI) 
  - Локальный аккаунт: admin@local.test / Admin123
  - Webhook URL: http://localhost:5678/webhook/document-ready
- [x] Эндпоинт /api/admin/metrics 

---

## Спринт 6 — Frontend + роли + полировка 🔄

- [x] Next.js: login, dashboard layout
- [x] i18n RU/EN (cookie-based)
- [x] Темы: светлая/тёмная Ash (custom ThemeProvider)
- [x] Иконки Phosphor, цветные иконки в sidebar
- [x] Sidebar + header
- [ ] Регистрация
- [x] Страница Documents: загрузка файлов (drag&drop), прогресс, статус 
- [x] Страница Knowledge: поиск по базе знаний ✅
- [x] Страница Chat: стриминг SSE, отображение источников ✅
- [x] Страница Tasks: список, создание (CRUD с модальными окнами) 
- [x] Дашборд метрик (admin) — визуализация `/api/admin/metrics` ✅
- [x] Роли: скрытие admin-страниц ✅
- [x] Страница Settings: профиль, тема, язык ✅
- [x] Favicon для приложения ✅
- [x] Декомпозиция больших компонентов/страниц ✅
- [x] Скролл для списков (documents, tasks, chat, knowledge) ✅
- [x] Переиспользуемые UI-компоненты (Button, Input, Card, Alert, Modal, PageShell и др.) ✅
- [x] Unit-тесты для компонентов (Jest + React Testing Library) ✅
- [x] Исправление hydration-ошибок (useMounted, useUser, SSR-safe IDs/dates) ✅
- [x] Кастомный стилизованный скроллбар ✅
- [x] Удаление сессий чата ✅
- [x] Исправлен noAccess для админа на странице метрик ✅
- [x] Кнопка загрузки документа в базу знаний ✅
- [x] Кнопка очистки поиска ✅
- [x] Страницы ошибок (error.tsx, not-found.tsx) ✅
- [ ] Документация: README с демо, скриншоты/видео
- [ ] CI (GitHub Actions: lint + tests)

---

## После MVP (backlog)

- [ ] OCR для сканов (PaddleOCR)
- [ ] Hybrid search (BM25 + vector)
- [ ] Reranking (cross-encoder)
- [ ] Multi-tenancy
- [ ] Локальные модели (Ollama)
- [ ] MinIO для файлов
- [ ] Prometheus/Grafana метрики
- [ ] Экспорт отчётов
- [x] Абстракция Vector DB (Chroma/Qdrant) ✅
- [x] Флаги USE_N8N / USE_DIFY ✅
- [x] Скрипты запуска (start.bat, npm scripts) ✅
