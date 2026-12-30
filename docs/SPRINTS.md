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
- [x] Эндпоинт /api/admin/metrics

---

## Спринт 6 — Frontend + роли + полировка 🔄

- [x] Next.js: login, dashboard layout
- [x] i18n RU/EN (cookie-based)
- [x] Темы: светлая Grafbase / тёмная графитовая (custom ThemeProvider)
- [x] Иконки Phosphor, монохромные иконки в sidebar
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

## Спринт 7 — Деплой на Vercel и production-инфраструктура ✅

- [x] `vercel.json`: multi-service (frontend `/`, backend `/api`)
- [x] Neon PostgreSQL + миграции Alembic, Qdrant Cloud как vector DB
- [x] LLM: Groq `openai/gpt-oss-20b` (OpenAI-compatible API)
- [x] Embeddings: Jina AI (`jina-embeddings-v3`, 1024 dim) вместо HF/Groq
- [x] Пересоздание Qdrant-коллекции под новую размерность векторов
- [x] Адаптация backend под serverless: `sqlalchemy[asyncio]` (greenlet), lazy-import `chromadb`, `/tmp` для загрузок на Vercel (`./uploads` локально)
- [x] CORS и `NEXT_PUBLIC_API_URL` без двойного `/api`
- [x] Production-проверка: логин, документы, `/knowledge` (search/ask), чат со стримингом

---

## Спринт 8 — n8n на VPS и Telegram-уведомления ✅

- [x] n8n развёрнут на шведском VPS через Docker Compose (SQLite, `IP:5678`, без домена)
- [x] Решены вопросы прав `/opt/n8n/.n8n` и `N8N_SECURE_COOKIE=false` для HTTP-доступа
- [x] Workflow «документ готов → Telegram» (webhook `document-ready`, активен)
- [x] Интеграция на Vercel: `USE_N8N=true`, `N8N_WEBHOOK_URL=http://<VPS_IP>:5678/webhook`
- [x] Уведомления в Telegram проверены на реальной загрузке документа
- [x] n8n/Dify вынесены из запуска проекта (убран `n8n` npm-скрипт, сервисы из docker-compose), код интеграции во флагах USE_N8N/USE_DIFY сохранён
- [x] Документация обновлена: `INTEGRATIONS.md`, `DEPLOYMENT.md`

---

## Спринт 9 — Дизайн-система Grafbase и производительность dev ✅

- [x] Сравнение трёх дизайн-систем (Ventriloc / Glassnode / Grafbase) на HTML-превью, выбран Grafbase
- [x] Токены Grafbase: светлая тема (`#eaeaea` + `#ffffff`) и мягкая графитовая тёмная, разделение блоков поверхностями без бордеров
- [x] Шрифт Inter (`next/font/google`, latin + cyrillic), радиусы 6/12/20/40px, тень только на primary CTA и preview-панелях
- [x] Градиентный announcement-бар только на странице логина
- [x] Общий `(app)/layout.tsx` с `PageShell` — сайдбар не перемонтируется при переходах
- [x] Удалён no-op `middleware.ts`; `optimizePackageImports` для `@phosphor-icons/react/ssr` (~9900 → ~1000 модулей)
- [x] Dev-режим переключён на Turbopack (`dev:frontend:webpack` как запасной вариант)
- [x] Backend: CORS-заголовки на 500-х ответах (`exception_handler`), `CORS_ORIGINS` по умолчанию с `localhost:3002`
- [x] Проверки: TypeScript, 33 Jest-теста, `next build`, все страницы в dev — 200

---

## Спринт 10 — Качество и надёжность (v0.2.1) ✅

- [x] CI: `.github/workflows/ci.yml` (ruff critical + pytest + jest + next build)
- [x] 16 unit-тестов бэкенда, интеграционные тесты под `@pytest.mark.integration`
- [x] `SECRET_KEY`: fail-fast в production, warning в dev; подсказка про Neon `-pooler`
- [x] Rate limit на `/api/auth/login` (10 попыток / 60 с) и `POST /api/auth/logout` с ревокацией refresh (`jti`)
- [x] Кэш метрик TTL 30 с; проверка magic bytes загружаемых файлов
- [x] Версия 0.2.1

---

## После MVP (backlog)

Стратегия развития зафиксирована в [docs/ROADMAP.md](ROADMAP.md). Принятая траектория:

- **v0.2.x 🔄** — инженерная база: CI (GitHub Actions), тесты бэкенда, SECRET_KEY,
  rate limit, кэш метрик, Neon pooling, пагинация, hybrid search / reranking
- **v0.3.0 ⏳** — CLM: реестр договоров, жизненный цикл, автонапоминания (n8n → Telegram)
- **v0.4.0 ⏳** — CRM: контрагенты как сущности, автосвязь документов и задач
- **v0.5.0 ⏳** — Service Desk: заявки через Telegram-бота, SLA, автоответы из RAG
- **v0.6.0+ ⏳** — Workflow согласований, BI-виджеты, коннекторы (1С, IMAP, Drive), OCR

Детализация каждого направления — в ROADMAP (разделы 2.1–2.7).
