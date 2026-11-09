# Руководство по деплою — DocuMind

## Архитектура

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Vercel    │────▶│   VPS       │────▶│   Neon      │
│  (Frontend) │     │ (Backend +  │     │ (PostgreSQL)│
│             │     │   n8n)      │     │             │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │ Qdrant Cloud│
                    │ (Vector DB) │
                    └─────────────┘
```

## Требования

- Аккаунты: Vercel, Neon, Qdrant Cloud, Groq
- VPS: Ubuntu 22.04, минимум 1 ядро, 1GB RAM, 10GB SSD
- Домен (для HTTPS)

---

## Шаг 1: База данных (Neon)

1. Зайдите на [neon.tech](https://neon.tech) → Create Project
2. Скопируйте `DATABASE_URL`:
   ```
   postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```
3. Примените миграции:
   ```bash
   cd backend
   alembic upgrade head
   ```
4. (Опционально) Загрузите seed-данные:
   ```bash
   python seed.py
   ```

---

## Шаг 2: Векторная БД (Qdrant Cloud)

1. Зайдите на [cloud.qdrant.io](https://cloud.qdrant.io) → Create Cluster
2. Выберите бесплатный tier (1GB)
3. Скопируйте:
   - `QDRANT_URL` (например, `https://xxx.qdrant.io`)
   - `QDRANT_API_KEY`

---

## Шаг 3: Настройка VPS

### 3.1 Подключение

```bash
ssh root@your-server-ip
```

### 3.2 Установка Docker

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
apt install docker-compose -y
```

### 3.3 Установка Nginx + Certbot

```bash
apt update
apt install nginx certbot python3-certbot-nginx -y
```

### 3.4 Настройка firewall

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

---

## Шаг 4: Деплой Backend

### 4.1 Клонирование репозитория

```bash
cd /opt
git clone https://github.com/your-repo/DocuMind.git
cd DocuMind
```

### 4.2 Dockerfile

Создайте `backend/Dockerfile`:

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 4.3 .env на VPS

Создайте `/opt/DocuMind/backend/.env`:

```env
APP_ENV=production
APP_NAME=DocuMind
SECRET_KEY=your-strong-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=https://your-frontend.vercel.app
DATABASE_URL=postgresql+asyncpg://user:pass@neon-host/db
OPENAI_API_KEY=gsk_...
OPENAI_BASE_URL=https://api.groq.com/openai/v1
EMBEDDING_PROVIDER=openai
EMBEDDING_MODEL=text-embedding-3-small
VECTOR_DB=qdrant
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-key
USE_N8N=true
USE_DIFY=false
N8N_WEBHOOK_URL=http://localhost:5678/webhook
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=20
```

### 4.4 docker-compose.yml

Создайте `/opt/DocuMind/docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    restart: always
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    volumes:
      - uploads:/app/uploads
    depends_on:
      - n8n

  n8n:
    image: n8nio/n8n:latest
    restart: always
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=your-password
      - N8N_HOST=n8n.yourdomain.com
      - N8N_PORT=5678
      - N8N_PROTOCOL=https
      - WEBHOOK_URL=https://n8n.yourdomain.com
      - GENERIC_TIMEZONE=Europe/Moscow
      - DB_TYPE=postgresdb
      - DB_POSTGRESDB_HOST=your-neon-host
      - DB_POSTGRESDB_PORT=5432
      - DB_POSTGRESDB_DATABASE=n8n
      - DB_POSTGRESDB_USER=your-user
      - DB_POSTGRESDB_PASSWORD=your-pass
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  uploads:
  n8n_data:
```

### 4.5 Запуск

```bash
cd /opt/DocuMind
docker-compose up -d
```

---

## Шаг 5: Nginx + HTTPS

### 5.1 Конфиг для backend

```bash
nano /etc/nginx/sites-available/backend
```

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 5.2 Конфиг для n8n

```bash
nano /etc/nginx/sites-available/n8n
```

```nginx
server {
    listen 80;
    server_name n8n.yourdomain.com;

    location / {
        proxy_pass http://localhost:5678;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### 5.3 Активация и SSL

```bash
ln -s /etc/nginx/sites-available/backend /etc/nginx/sites-enabled/
ln -s /etc/nginx/sites-available/n8n /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx

certbot --nginx -d api.yourdomain.com
certbot --nginx -d n8n.yourdomain.com
```

---

## Шаг 6: Frontend на Vercel

1. Зайдите на [vercel.com](https://vercel.com)
2. **New Project** → Import Git Repository
3. **Root Directory:** `frontend`
4. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://api.yourdomain.com
   ```
5. **Deploy**

---

## Шаг 7: Настройка n8n

1. Откройте `https://n8n.yourdomain.com`
2. Войдите: `admin` / `your-password`
3. Создайте workflow:
   ```
   [Webhook] → [Telegram]
   ```
4. Webhook path: `document-ready`
5. Telegram chat_id: ваш chat_id
6. Активируйте workflow

---

## Шаг 8: Проверка

```bash
# Проверка backend
curl https://api.yourdomain.com/health

# Проверка n8n
curl https://n8n.yourdomain.com/healthz

# Проверка frontend
# Откройте https://your-frontend.vercel.app
```

---

## Чек-лист перед деплоем

- [ ] Neon БД создана, миграции применены
- [ ] Qdrant Cloud кластер создан
- [ ] VPS настроен (Docker, Nginx, Certbot)
- [ ] docker-compose.yml создан и запущен
- [ ] .env настроен на VPS
- [ ] Nginx + SSL настроены
- [ ] Frontend задеплоен на Vercel
- [ ] n8n workflow создан и активирован
- [ ] CORS_ORIGINS содержит URL frontend
- [ ] Тест: загрузка документа → Telegram уведомление

---

## Порядок действий (рекомендуемый)

1. **Сначала:** Neon + Qdrant Cloud (5 минут)
2. **Затем:** VPS + Docker + Nginx (30 минут)
3. **Потом:** Backend deploy (10 минут)
4. **Потом:** Frontend deploy на Vercel (5 минут)
5. **В конце:** n8n workflow + тест (10 минут)

**Общее время:** ~1 час при наличии всех аккаунтов.

---

## Демонстрация интеграций

### n8n (автоматизация)
- Workflow: "Документ готов → Уведомление в Telegram"
- Скриншот: ![n8n](docs/screenshots/n8n-workflow.png)
- Telegram бот: @YourBot
- При загрузке документа в DocuMind бот отправляет уведомление

### Dify (RAG-чатбот)
- Приложение: Knowledge Retrieval + Chatbot
- Скриншот: ![Dify](docs/screenshots/dify-chatbot.png)

### Live Demo
- Frontend: https://documind.vercel.app
- Backend API: https://api.yourdomain.com

### Демо-аккаунты
- Admin: admin@example.com / admin123
- User: demo@example.com / demo123
- Guest: guest@example.com / guest123

---

## Устранение неполадок

### Backend не запускается
- Проверьте логи: `docker-compose logs backend`
- Убедитесь, что `.env` заполнен корректно
- Проверьте подключение к Neon: `psql $DATABASE_URL`

### n8n не работает
- Проверьте логи: `docker-compose logs n8n`
- Убедитесь, что workflow активирован
- Проверьте webhook URL: `https://n8n.yourdomain.com/webhook/document-ready`

### Frontend не подключается к backend
- Проверьте `NEXT_PUBLIC_API_URL` в Vercel
- Проверьте CORS_ORIGINS на backend
- Откройте DevTools → Network → проверьте запросы

### Telegram уведомления не приходят
- Проверьте `USE_N8N=true` в `.env`
- Проверьте логи backend: должно быть `n8n notified: ...`
- Проверьте Telegram node в n8n: правильно ли указан chat_id?
- Проверьте, активирован ли workflow в n8n
