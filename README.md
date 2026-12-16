# Fitness Tracker

Веб-приложение для отслеживания физической активности: тренировок, шагов и калорий.

## Функциональность

- ⚡ **Тренировки** — добавление, просмотр и удаление тренировок с указанием типа, длительности и сожженных калорий
- 👟 **Шаги** — ежедневный учет шагов, калорий и дистанции
- 📊 **Статистика** — общая статистика по активности (тренировки, калории, шаги)

## Технологии

- **Backend**: Python, FastAPI, SQLAlchemy, PostgreSQL
- **Frontend**: React, TypeScript, Vite
- **Orchestration**: Docker, Docker Compose

## Запуск

```bash
# Копировать .env
cp .env.example .env

# Development (с hot-reload)
docker compose --profile dev up --build frontend-dev
# http://localhost:5173

# Production
docker compose --profile prod up --build frontend
# http://localhost:80
```

## API

### Workouts
- `GET /api/workouts` — получить все тренировки
- `GET /api/workouts/{id}` — получить тренировку по ID
- `POST /api/workouts` — создать тренировку
- `PUT /api/workouts/{id}` — обновить тренировку
- `DELETE /api/workouts/{id}` — удалить тренировку

### Steps
- `GET /api/steps` — получить все записи шагов
- `GET /api/steps/{id}` — получить запись по ID
- `POST /api/steps` — создать запись шагов
- `PUT /api/steps/{id}` — обновить запись
- `DELETE /api/steps/{id}` — удалить запись

### Stats
- `GET /api/stats` — получить общую статистику