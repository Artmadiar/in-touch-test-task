# In Touch — Test Task

Канбан-доска на Next.js 16 (App Router) + Prisma 6 + SQLite.

## Стек

- **Next.js** (App Router, Server Components, Server Actions)
- **Prisma ORM** + **SQLite**
- **JWT** в HttpOnly cookie (`jose`), middleware-проверка
- **Drag-and-drop**: `@hello-pangea/dnd`
- **Tailwind CSS v4**
- **Zod** для валидации входных данных в Server Actions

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
- **`SEED_USERNAME`**, **`SEED_PASSWORD`** — учётка, создаваемая при сиде (если не задать — пара `user` / `user`)

После первого запуска автоматически:

- пользователь из `SEED_USERNAME` с паролем из `SEED_PASSWORD`;
- три колонки **Backlog**, **В процессе**, **Сделано**, если их ещё нет;
- по одной типовой карточке в каждой: **сыр чеддер**, **лосось в банке**, **сироп клюквенный**.

Приложение доступно на [http://localhost:3000](http://localhost:3000).

## Локальный запуск без Docker

```bash
cp example.env .env
npm install
npm run db:generate   # генерация Prisma Client
npm run db:push       # применение схемы к SQLite
npm run db:seed       # сид user + колонок и карточек
npm run dev
```

## Полезные команды

| Команда                | Что делает |
|------------------------|------------|
| `npm run dev`          | Next.js dev-сервер |
| `npm run build`        | production-сборка |
| `npm run lint`         | ESLint |
| `npm run db:generate`  | сгенерировать Prisma Client (`@prisma/client`) |
| `npm run db:push`      | применить `schema.prisma` к БД (без миграций) |
| `npm run db:seed`      | запустить `prisma/seed.ts` |
| `npm run db:studio`    | открыть **Prisma Studio** на http://localhost:5555 — GUI для просмотра/правки данных |

Сбросить БД и пересеять локально:

```bash
rm prisma/dev.db
npm run db:push
npm run db:seed
```

В Docker база лежит в томе `sqlite_data` — для сброса:

```bash
docker compose down -v
docker compose up -d
```

## Структура

```
app/
  (auth)/login/        # страница входа: server-page + client-form
  (board)/page.tsx     # доска (Server Component, читает данные из Prisma)
  actions/             # Server Actions
    auth.ts            # login / logout
    board.ts           # CRUD колонок и карточек, persist порядка
components/
  board/
    board.tsx          # оркестратор: state + DnD + рендер
    board-header.tsx   # шапка (Add column / Log out)
    board-modals.tsx   # три модалки (карточка, колонка, confirm)
    column.tsx         # колонка с её картами
    card.tsx           # карточка
    icons.tsx          # SVG-иконки
    use-board-modals.ts # хук с состоянием модалок и обёрткой над actions
  modals/
    card-modal.tsx, column-modal.tsx, confirm-modal.tsx
lib/
  auth.ts              # подпись/проверка JWT
  board-dnd.ts         # чистые helpers для DnD (reorderColumns, moveCard)
  prisma.ts            # singleton PrismaClient (с защитой от HMR)
  seed-defaults.ts     # SEED_USERNAME / SEED_PASSWORD c дефолтами
  types.ts             # BoardCard / BoardColumn
middleware.ts          # редиректы для авторизации
prisma/
  schema.prisma, seed.ts, dev.db
```

## Авторизация

- Логин и пароль — те, что в `SEED_USERNAME` / `SEED_PASSWORD` из `.env` (по умолчанию `user` / `user`).
- После логина выпекается JWT и кладётся в `token` (HttpOnly cookie). `middleware.ts` редиректит:
  - анонима с любого пути — на `/login`;
  - залогиненного с `/login` — на `/`.

## Возможности

- Перемещение карточек drag-and-drop между колонками и внутри колонки.
- Перемещение колонок drag-and-drop.
- В форме карточки — выпадающий список колонок (`<select>`).
- CRUD карточек и колонок, мягкое подтверждение удаления.

## Архитектурные заметки

### Рендеринг и потоки данных

`app/(board)/page.tsx` — **Server Component**: читает доску из Prisma, отдаёт сериализованный массив в клиентский `Board`. Изменения идут через **Server Actions** в `app/actions/board.ts`; они валидируют вход через `zod`, пишут в БД и зовут `revalidatePath("/")`. После завершения действия клиент дёргает `router.refresh()` — Next перерендерит серверный лейаут, новые `initialColumns` прилетают пропом, и хук в `Board` синхронизирует локальный state.

Локальный state в `Board` нужен ради **оптимистичного UI** при drag-and-drop: переставляем сразу, а персист идёт в фоне в `startTransition`.

### Tailwind — как читать классы

Tailwind — **utility-first**: ты не пишешь CSS-файлы, а собираешь стиль из коротких классов прямо в JSX. Каждый класс — одна ответственность.

Базовые группы:

- **Раскладка/flex/grid**: `flex`, `grid`, `flex-col`, `items-center`, `justify-between`, `gap-2`, `gap-4`
- **Размеры**: `w-full`, `w-[320px]`, `h-fit`, `max-h-[calc(100vh-10rem)]`, `min-h-screen`
- **Отступы**: `p-3` (padding), `px-4 py-2` (по осям), `mt-4`, `mb-4`
- **Цвет**: `bg-zinc-100`, `text-zinc-700`, `border-zinc-200`. Шкала идёт `50…950`.
- **Скругление/тень/border**: `rounded-md`, `shadow-sm`, `border`
- **Типографика**: `text-sm`, `font-medium`, `text-2xl font-bold`

**Варианты-префиксы** (модификаторы состояния/брейкпоинта):

- `hover:bg-zinc-100` — при наведении
- `focus:ring-2`, `disabled:opacity-60`, `active:cursor-grabbing`
- `md:p-6` — на ≥ 768px
- `dark:bg-zinc-900` — в тёмной теме (если включена)

**Произвольные значения** (Just-In-Time): `max-w-[1400px]`, `h-[calc(100vh-10rem)]`, `w-[320px]` — то, что не лезет в стандартную шкалу. Tailwind при сборке генерирует только те классы, которые реально встретились в коде → итоговый CSS маленький.

Пример из `column.tsx`:

```
flex h-fit max-h-[calc(100vh-10rem)] w-[320px] flex-col rounded-xl border border-zinc-200 bg-zinc-50
```

переводится как: «flex-контейнер по высоте контента, но не выше viewport−10rem, шириной 320px, с колонками по вертикали, скруглением 12px, серым бордером и фоном zinc-50».

### Drag-and-drop (`@hello-pangea/dnd`)

Это форк `react-beautiful-dnd` с теми же тремя примитивами:

- **`<DragDropContext onDragEnd>`** — корневая обёртка; принимает колбэк, в который придёт результат перетаскивания.
- **`<Droppable droppableId type>`** — зона, куда можно бросать. У нас две вложенные:
  - внешняя `droppableId="board"` с `type="COLUMN"` — принимает только колонки;
  - в каждой колонке — `<Droppable droppableId={column.id} type="CARD">` — принимает только карточки.
- **`<Draggable draggableId index>`** — то, что таскаем. У колонки `dragHandleProps` повешен на её `<header>` — таскать можно только за шапку, чтобы клики по кнопкам внутри шапки не запускали драг (отсюда `onMouseDown` со `stopPropagation` на иконках). У карточки `dragHandleProps` на самом теле — карточка тащится целиком.

В `onDragEnd` приходит `{ source, destination, type }`. Логика собрана в чистых функциях:

- `reorderColumns(columns, fromIndex, toIndex)` — перестановка колонок;
- `moveCard(columns, source, destination)` — перемещение карточки между или внутри колонок;
- `normalizeColumns(columns)` — пересчёт `order` в плотные индексы 0..N-1 и синхронизация `card.columnId`.

Дальше `Board` обновляет локальный state (мгновенный отклик), а в `startTransition` вызывает `persistBoardOrderAction(...)` — одна транзакция в БД, обновляющая `order` и `columnId` всех затронутых сущностей. После — `router.refresh()` подтягивает свежий снапшот с сервера.
