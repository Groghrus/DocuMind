# Архитектура — DocuMind

## 1. Обзор

Платформа построена как набор сервисов в Docker Compose. Frontend общается с Backend по REST/SSE.
Backend содержит AI-модули (обработка документов, RAG, ассистент). Vector DB хранит embeddings.
n8n и Dify — отдельные сервисы, интегрируются с backend через REST/webhooks.

## 2. Диаграмма

```mermaid
flowchart LR
    U[Пользователь] --> FE[Frontend<br/>Next.js]
    FE -->|REST/SSE| BE[Backend<br/>FastAPI]
    BE --> PG[(PostgreSQL)]
    BE --> QD[(Qdrant)]
    BE --> FS[(File Storage<br/>volume)]
    BE --> LLM[LLM API<br/>OpenAI/Anthropic]
    BE -->|webhook/REST| N8N[n8n]
    N8N --> TG[Telegram/Slack]
    N8N --> BE
    DIFY[Dify] -->|eval API| BE
    BE -->|docs API| DIFY
```

## 3. Слои Backend

```
app/
├── api/          # роутеры (auth, documents, chat, tasks, knowledge, admin)
├── core/         # config (pydantic-settings), security (JWT), logging, deps
├── models/       # SQLAlchemy ORM модели
├── schemas/      # Pydantic схемы (request/response)
├── services/     # бизнес-логика (document_service, task_service, ...)
├── ai/           # AI-модули
│   ├── llm/      # клиент LLM, промпты
│   ├── rag/      # chunking, embeddings, retrieval, reranking
│   ├── documents/# extractors (pdf, docx, xlsx, ocr), classifiers
│   ├── agents/   # ассистент, function calling, tools
│   └── eval/     # метрики качества
└── main.py
```

## 4. Основные компоненты

### 4.1. Document Processing Pipeline

```
upload → save file → extract text → classify (LLM) → extract fields (LLM, Pydantic) → chunk → embed → upsert Qdrant → status=ready
```

Ошибки на любом шаге → `status=failed`, запись в лог, уведомление (n8n).

### 4.2. RAG Pipeline

```
query → embed query → vector search (Qdrant, top-k) → (optional) rerank → build context → LLM answer with citations
```

### 4.3. Assistant (Function Calling)

Инструменты (tools):
- `search_knowledge_base(query)` — поиск по базе знаний.
- `search_user_documents(query)` — поиск по документам пользователя.
- `extract_document_fields(document_id)` — извлечение полей.
- `create_task(title, description, document_id?)` — создание задачи.
- `send_notification(channel, message)` — отправка уведомления (через n8n).

Цикл: LLM решает, какой tool вызвать → backend выполняет → результат возвращается LLM → финальный ответ.

### 4.4. Интеграция с n8n

- Backend шлёт webhook в n8n при событиях (document.ready, task.created).
- n8n вызывает backend API для получения данных.
- Конфигурация webhook URL через `.env`.

### 4.5. Интеграция с Dify

- Backend предоставляет API для получения документов/чанков (для индексации в Dify).
- Dify используется для evaluation: загрузка тест-кейсов, запуск, сбор метрик.
- (Опционально) Dify как альтернативный агент-движок для сравнения.

## 5. Модель данных (PostgreSQL)

### users
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| email | varchar unique | |
| password_hash | varchar | bcrypt |
| role | enum (admin, user) | |
| created_at | timestamptz | |

### documents
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| user_id | uuid FK users | владелец |
| filename | varchar | |
| mime_type | varchar | |
| size_bytes | bigint | |
| storage_path | varchar | путь к файлу |
| status | enum | uploaded/extracting/.../ready/failed |
| doc_type | varchar nullable | классификация |
| extracted_text | text nullable | |
| fields | jsonb nullable | извлечённые поля |
| error | text nullable | |
| created_at, updated_at | timestamptz | |

### knowledge_documents
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| title | varchar | |
| source | varchar | |
| created_at | timestamptz | |

### chunks
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| document_id | uuid FK (documents или knowledge_documents) | |
| chunk_index | int | |
| content | text | |
| metadata | jsonb | |

### chat_sessions
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| user_id | uuid FK | |
| title | varchar | |
| created_at | timestamptz | |

### chat_messages
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| session_id | uuid FK | |
| role | enum (user, assistant, tool) | |
| content | text | |
| tool_calls | jsonb nullable | |
| created_at | timestamptz | |

### tasks
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| user_id | uuid FK | |
| title | varchar | |
| description | text | |
| status | enum (todo, in_progress, done) | |
| document_id | uuid FK nullable | |
| created_at, updated_at | timestamptz | |

### evaluation_cases
| колонка | тип | описание |
|---------|-----|----------|
| id | uuid PK | |
| question | text | |
| expected_answer | text | |
| expected_sources | jsonb | |
| tags | varchar[] | |

## 6. API (основные эндпоинты)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`

### Documents
- `POST /api/documents` (multipart upload)
- `GET /api/documents`
- `GET /api/documents/{id}`
- `GET /api/documents/{id}/status`
- `DELETE /api/documents/{id}`

### Knowledge Base
- `POST /api/knowledge/documents` (upload + index)
- `GET /api/knowledge/documents`
- `POST /api/knowledge/search` (query → chunks)

### Chat
- `POST /api/chat/sessions`
- `GET /api/chat/sessions`
- `POST /api/chat/sessions/{id}/messages` (SSE stream)
- `GET /api/chat/sessions/{id}/messages`

### Tasks
- `GET /api/tasks`
- `POST /api/tasks`
- `PATCH /api/tasks/{id}`
- `DELETE /api/tasks/{id}`

### Admin / Metrics
- `GET /api/admin/metrics` (токены, latency, кол-во документов)
- `GET /api/health`

### Webhooks (для n8n)
- `POST /api/webhooks/n8n/document-ready`
- `POST /api/webhooks/n8n/task-created`

## 7. Поток обработки документа (sequence)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant Q as Qdrant
    participant LLM as LLM API
    participant N8N as n8n

    U->>FE: загрузить файл
    FE->>BE: POST /api/documents
    BE->>BE: save file, status=uploaded
    BE-->>FE: 201 {id, status}
    BE->>BE: extract text (async)
    BE->>LLM: classify + extract fields
    LLM-->>BE: result
    BE->>BE: chunk + embed
    BE->>Q: upsert vectors
    BE->>BE: status=ready
    BE->>N8N: webhook document.ready
    N8N->>U: уведомление (Telegram)
```

## 8. Безопасность

- Пароли: bcrypt (passlib).
- JWT: access (15 мин) + refresh (7 дней), секрет из `.env`.
- CORS: разрешённые origins из `.env`.
- Валидация файлов: проверка расширения и MIME, лимит размера (по умолчанию 20 МБ).
- Роли проверяются через dependency `require_role`.
- Логирование запросов к LLM без сохранения персональных данных (маскирование).

## 9. Наблюдаемость

- Логи: structlog (JSON), уровни из `.env`.
- Метрики: счётчики запросов, токенов, latency (in-memory или Prometheus позже).
- Health-check: `/api/health` (проверка БД, Qdrant, LLM).

## 10. Развёртывание

Всё через `docker-compose.yml` в корне:
- `backend`, `frontend`, `postgres`, `qdrant`, `n8n`, `dify` (опционально).
- Volumes: `pgdata`, `qdrant_data`, `n8n_data`, `uploads`, `dify_data`.
- Сеть: `documind-net`.

См. `docker-compose.yml` и `.env.example`.
