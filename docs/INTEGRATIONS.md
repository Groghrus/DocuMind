# Интеграции: Dify и n8n

Руководство по настройке интеграций DocuMind с Dify (RAG-чатбот) и n8n (автоматизация).

---

## 1. Dify — RAG-чатбот

### 1.1 Установка Dify (Docker)

Dify устанавливается отдельно в `D:\projects\StartUp\dify`.

```powershell
cd D:\projects\StartUp\dify\docker
docker compose up -d
```

Web UI: http://localhost (порт 80)
API: http://localhost/v1

### 1.2 Настройка провайдеров

В Dify → **Settings → Model Providers**:

| Провайдер | Модель | Назначение |
|-----------|--------|------------|
| Groq | `openai/gpt-oss-20b` (или `qwen/qwen3.8-27b`) | LLM для ответов |
| Cohere | `embed-multilingual-v3.0` | Embeddings для базы знаний |

> **Важно:** Cohere удалил модели `command` и `command-r` (сентябрь 2025). Используй актуальные: `command-a-03-2025`, `command-r-08-2024`, `command-r-plus-08-2024` или переключись на Groq для LLM.

### 1.3 База знаний

1. Dify → **Knowledge** → **Create Knowledge**
2. Выбери тип: **HQ-Гибрид** (гибридный поиск работает лучше полного текста)
3. Загрузи документы (UTF-8, кириллица корректно)
4. Embeddings: Cohere `embed-multilingual-v3.0`
5. Дождись статуса **Available**

### 1.4 Создание приложения (Chatbot)

1. **Studio → Create App → Chatbot** (не Chatflow — проще для RAG)
2. **Knowledge** → выбери базу знаний
   - Top K: 5
   - Score Threshold: 0.1–0.3
3. **Model**: выбери LLM (Groq или Cohere)
4. **Prompt** (системный):
   ```
   Ты — корпоративный помощник. Отвечай на вопросы, используя ТОЛЬКО информацию из предоставленного контекста.

   Контекст:
   {{#context#}}

   Если ответа нет в контексте — скажи об этом. Цитируй источники.
   ```
5. **Save**

### 1.5 Тестирование

Вкладка **Preview** → задай вопрос по документам. Проверь вкладку **Logs**, что Knowledge Retrieval возвращает чанки со score > 0.

### 1.6 API-ключ

1. Вкладка **API Access** → **Create API Key**
2. Скопируй ключ
3. Добавь в `D:\projects\StartUp\DocuMind\.env`:
   ```env
   USE_DIFY=true
   DIFY_API_URL=http://localhost/v1
   DIFY_API_KEY=<твой_ключ>
   ```

### 1.7 Проверка интеграции

```powershell
curl -X POST http://localhost:8000/api/webhooks/dify/test \
  -H "Content-Type: application/json" \
  -d '{"question": "Кто исполнитель по договору?"}'
```

Ожидаемый ответ: `{"answer": "Исполнителем по договору является ООО ЛУИС+..."}`

### 1.8 Частые проблемы

| Проблема | Решение |
|----------|---------|
| LLM ошибка «model was removed» | Обнови модель в блоке LLM (Cohere `command-a-03-2025` или Groq) |
| Knowledge Retrieval возвращает 0 чанков | Проверь, что база знаний выбрана в настройках приложения; понизь Score Threshold |
| Контекст пустой в промпте | Вставь `{{#context#}}` в System Prompt |
| Документ не индексируется | Проверь кодировку (UTF-8), статус «Available» |

---

## 2. n8n — автоматизация уведомлений

### 2.1 Установка и запуск

n8n работает на встроенной SQLite (данные в `~/.n8n`).

```powershell
# Через Docker (рекомендуется)
docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n:latest

# Или через npx (нужно установить sqlite3: npm install -g sqlite3)
npx n8n start
```

Web UI: http://localhost:5678

> При первом запуске n8n предложит создать аккаунт. Старый аккаунт `admin@local.test / Admin123` не сохранён — создайте новый.

> **Важно:** n8n использует встроенную SQLite по умолчанию. Данные хранятся в `~/.n8n` (Windows: `C:\Users\<user>\.n8n`).

### 2.2 Настройка workflow «Документ готов → Уведомление»

#### Шаг 1 — Webhook (Trigger)

1. Создай новый workflow: **+ Add workflow**
2. Добавь ноду **Webhook**
3. Настройки:
   - HTTP Method: **POST**
   - Path: `document-ready`
   - Respond: **When Last Node Finishes**
   - Response Data: **First Entry JSON**
4. Production URL: `http://localhost:5678/webhook/document-ready`

#### Шаг 2 — Telegram (Send Text Message)

1. Добавь ноду **Telegram**
2. Credentials: создай новый → вставь токен бота (от @BotFather)
3. Chat ID: твой chat ID (узнать через @userinfobot)
4. Text:
   ```
   Новый документ: {{ $json.body.filename }}
   Статус: {{ $json.body.status }}
   ```
5. Соедини: **Webhook → Telegram**

#### Шаг 3 — Публикация и активация

1. Нажми **Save** (Ctrl+S)
2. Нажми **Publish** → введи Version Name (например, `v1`)
3. Включи **Active** (переключатель вверху)

> **Важно:** Production URL работает только когда workflow **Active**. Test URL (`/webhook-test/...`) работает только в режиме **Execute workflow** (одноразово, 2 минуты).

### 2.3 Включение интеграции в DocuMind

В `.env`:
```env
USE_N8N=true
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

Перезапусти бэкенд.

### 2.4 Как работает

```
DocuMind (backend) ──POST──► n8n (webhook) ──► Telegram
```

- При загрузке документа DocuMind отправляет POST на n8n webhook
- Payload: `{"document_id": "...", "filename": "contract.txt", "status": "ready"}`
- n8n получает данные и отправляет уведомление в Telegram

### 2.5 Частые проблемы

| Проблема | Решение |
|----------|---------|
| Webhook возвращает 404 | Workflow не активирован — включи **Active** |
| Webhook возвращает 500 | Ошибка в workflow — смотри **Executions** → упавшая нода |
| «Service refused the connection» | Замени `localhost` на `127.0.0.1` в HTTP Request |
| «Invalid token» / «Not authenticated» | Токен JWT протух — обнови Header Auth credential или убери HTTP Request (передавай данные через webhook) |
| Уведомление не приходит | Проверь, что `USE_N8N=true` в `.env` и бэкенд перезапущен |
| Токен в n8n устаревает | Решение: передавай все данные через webhook payload, убери HTTP Request из workflow |

### 2.6 Рекомендуемая архитектура workflow

```
Webhook (POST document-ready) → Telegram (Send Text Message)
```

Без HTTP Request — все данные (`filename`, `status`) приходят в webhook payload. Это устраняет проблему протухающих токенов.

---

## 3. Переменные окружения DocuMind

```env
# Dify
USE_DIFY=true
DIFY_API_URL=http://localhost/v1
DIFY_API_KEY=<ключ_из_dify>

# n8n
USE_N8N=true
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

---

## 4. Порты

| Сервис | Порт | URL |
|--------|------|-----|
| DocuMind Backend | 8000 | http://localhost:8000 |
| DocuMind Frontend | 3002 | http://localhost:3002 |
| Dify Web UI | 80 | http://localhost |
| Dify API | 80 | http://localhost/v1 |
| n8n Web UI | 5678 | http://localhost:5678 |
| PostgreSQL | 5432 | localhost |
