# Stride — личный таск-трекер

Tech-направленный таск-трекер с проектами, прогрессом в %, today-планом, streak-ом и Cmd+K палитрой.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · PostgreSQL (через `pg`) · Server Actions

---

## Деплой на Vercel + Neon (бесплатно)

### 1. Залить код в GitHub

```bash
cd product-mvp
git init
git add .
git commit -m "init: stride mvp"
gh repo create stride --public --source=. --push
# или вручную: создай репо на github.com и
# git remote add origin git@github.com:USER/stride.git && git push -u origin main
```

### 2. Подключить Vercel

1. Открой https://vercel.com → войди через GitHub
2. **New Project** → выбери репо `stride` → **Import**
3. Framework: Next.js (определится автоматически)
4. **Не нажимай Deploy ещё раз** — сначала нужна БД

### 3. Подключить Postgres (Neon через Vercel Marketplace)

1. В проекте Vercel → вкладка **Storage** → **Create Database** → **Neon (Serverless Postgres)** → бесплатный план
2. Vercel автоматически добавит переменную `DATABASE_URL` в Environment Variables
3. Дополнительно добавь переменную **STRIDE_SEED = 1** (только на первый деплой — создаст 3 demo-проекта). После первого запуска можно удалить.

### 4. Деплой

1. **Deployments** → **Redeploy** (или просто push в main)
2. Через ~1 минуту получишь URL вида `stride-xxx.vercel.app`
3. Открой → должен появиться экран с 3 demo-проектами

### 5. После первого запуска

- Удали переменную `STRIDE_SEED` в Vercel → Settings → Environment Variables, чтобы будущие деплои не пытались сидить
- Можешь удалить demo-проекты прямо из UI и завести свои

---

## Локальная разработка

```bash
cp .env.example .env.local
# Открой .env.local и впиши DATABASE_URL — варианты:
#  - Postgres локально: postgresql://localhost:5432/stride
#  - Neon бесплатно: https://neon.tech → новый проект → connection string
npm install
npm run dev
```

Откроется на http://localhost:3000.

Чтобы засидить тестовые данные, поставь в `.env.local` `STRIDE_SEED=1` — при первом запросе БД заполнится, если она пустая.

---

## Бэкап

Neon делает бэкапы автоматически (point-in-time recovery до 7 дней на free tier).
Ручной dump:

```bash
pg_dump "$DATABASE_URL" > stride-backup-$(date +%Y%m%d).sql
```

Восстановление:

```bash
psql "$DATABASE_URL" < stride-backup-20260429.sql
```

---

## Шорткаты

- `⌘K` / `Ctrl+K` — палитра команд (быстрый переход к проекту, статистике)
- `N` — на странице проекта: фокус на форму новой задачи
- `★` — пометить задачу для today-плана
- Клик по `P1/P2/P3/—` — циклить приоритет

---

## Дальнейшие идеи

- Уведомления / напоминания (web push)
- История по дням и проектам с графиками
- Subtasks / чек-листы внутри задач
- Заметки к задачам
- Drag-reorder задач
- Pomodoro-таймер
- Экспорт всей БД в JSON одной кнопкой
- Мобильное приложение через Capacitor / PWA install
