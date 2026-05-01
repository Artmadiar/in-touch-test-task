# Architecture & Implementation Notes

## Rendering and data flow

`app/(board)/page.tsx` is a **Server Component**: it reads the board from Prisma and passes a serialized array to the client `Board` component. Mutations go through **Server Actions** in `app/actions/board.ts` — they validate input with `zod`, write to the DB, and call `revalidatePath("/")`. The client then calls `router.refresh()`, which re-renders the server layout and delivers fresh `initialColumns` as a prop. The hook inside `Board` syncs local state from the new prop.

Local state in `Board` exists for **optimistic UI** during drag-and-drop: the UI updates immediately while persistence runs in the background inside `startTransition`.

## Drag-and-drop (`@hello-pangea/dnd`)

Fork of `react-beautiful-dnd` with the same three primitives:

- **`<DragDropContext onDragEnd>`** — root wrapper; receives the drag result.
- **`<Droppable droppableId type>`** — drop zone. Two nested levels:
  - outer `droppableId="board"` with `type="COLUMN"` — accepts columns only;
  - per-column `<Droppable droppableId={column.id} type="CARD">` — accepts cards only.
- **`<Draggable draggableId index>`** — the draggable item. Columns use `dragHandleProps` on the `<header>` so only the header initiates a drag (button clicks inside don't trigger it, hence `onMouseDown` with `stopPropagation` on icons). Cards use `dragHandleProps` on the card body.

`onDragEnd` receives `{ source, destination, type }`. Logic is in pure helpers:

- `reorderColumns(columns, fromIndex, toIndex)` — reorder columns;
- `moveCard(columns, source, destination)` — move a card between or within columns;
- `normalizeColumns(columns)` — recalculate `order` as dense 0..N-1 indices and sync `card.columnId`.

After updating local state `Board` calls `persistBoardOrderAction(...)` in `startTransition` — one DB transaction that updates `order` and `columnId` for all affected entities. Then `router.refresh()` pulls a fresh snapshot from the server.

## Tailwind CSS v4

Utility-first: styles are composed from short classes in JSX. Each class has one responsibility.

Common groups used in this project:

- **Layout/flex/grid**: `flex`, `grid`, `flex-col`, `items-center`, `justify-between`, `gap-2`
- **Sizing**: `w-full`, `w-[320px]`, `h-fit`, `max-h-[calc(100vh-10rem)]`, `min-h-screen`
- **Spacing**: `p-3`, `px-4 py-2`, `mt-4`, `mb-4`
- **Color**: `bg-zinc-100`, `text-zinc-700`, `border-zinc-200` (scale: 50–950)
- **Border/shadow**: `rounded-md`, `shadow-sm`, `border`
- **Typography**: `text-sm`, `font-medium`, `text-2xl font-bold`

State/breakpoint modifiers: `hover:`, `focus:`, `disabled:`, `active:`, `md:`, `dark:`.

Arbitrary values (JIT): `max-w-[1400px]`, `h-[calc(100vh-10rem)]`, `w-[320px]` — the build emits only classes that actually appear in source, keeping the CSS bundle small.

## Project structure

```
app/
  (auth)/login/        # login page: server page + client form
  (board)/page.tsx     # board page (Server Component, reads from Prisma)
  actions/
    auth.ts            # login / logout
    board.ts           # CRUD for columns and cards, persist order
components/
  board/
    board.tsx          # orchestrator: state + DnD + render
    board-header.tsx   # header (Add column / Log out)
    board-modals.tsx   # three modals (card, column, confirm)
    column.tsx         # column with its cards
    card.tsx           # card
    icons.tsx          # SVG icons
    use-board-modals.ts  # hook with modal state and action wrappers
  modals/
    card-modal.tsx, column-modal.tsx, confirm-modal.tsx
lib/
  auth.ts              # JWT sign / verify
  board-dnd.ts         # pure DnD helpers (reorderColumns, moveCard)
  prisma.ts            # singleton PrismaClient (HMR-safe)
  seed-defaults.ts     # SEED_USERNAME / SEED_PASSWORD with defaults
  types.ts             # BoardCard / BoardColumn
middleware.ts          # auth redirects
prisma/
  schema.prisma, seed.ts, dev.db
```

## Authentication

- Credentials come from `SEED_USERNAME` / `SEED_PASSWORD` in `.env` (default: `user` / `user`).
- On login a JWT is issued and stored in the `token` HttpOnly cookie.
- `middleware.ts` redirects unauthenticated users to `/login` and authenticated users away from `/login` to `/`.
