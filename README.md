# In Touch - Test Task

Канбан-доска на Next.js + Prisma + SQLite.

## Технологии

- Next.js (App Router, TypeScript)
- Prisma ORM + SQLite
- JWT auth (HttpOnly cookie)
- Drag-and-drop: `@hello-pangea/dnd`
- Tailwind CSS

## Запуск через Docker (как в ТЗ)

```bash
git pull
cp example.env .env
nano .env
docker compose up -d
```

В `.env` задаются как минимум:

- **`DATABASE_URL`** — путь к файлу SQLite (относительно каталога `prisma/`), например `file:./dev.db`
- **`JWT_SECRET`** — секрет подписи cookie
- **`SEED_USERNAME`**, **`SEED_PASSWORD`** — учётная запись, создаваемая при сиде (если переменную не задать, подставляется **`user`**)

После первого запуска автоматически:

- пользователь из **`SEED_USERNAME`** с паролем из **`SEED_PASSWORD`** (по умолчанию пара `user` / `user`);
- три колонки **Backlog**, **В процессе**, **Сделано**, если их ещё нет;
- по одной типовой карточке в каждой: **сыр чеддер**, **лосось в банке**, **сироп клюквенный**.

Приложение доступно на [http://localhost:3000](http://localhost:3000).

## Локальный запуск без Docker

```bash
cp example.env .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

## Авторизация

- Логин и пароль — как в **`SEED_USERNAME`** / **`SEED_PASSWORD`** из `.env` (в `example.env` по умолчанию **`user`** / **`user`**)

## Основные возможности

- Перемещение карточек между колонками drag-and-drop.
- При создании и редактировании карточки — выпадающий список с названиями колонок.
- Перемещение колонок drag-and-drop.
- CRUD карточек (создание, редактирование, удаление).
- CRUD колонок (добавление, переименование, удаление).
