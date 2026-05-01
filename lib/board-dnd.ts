import type { BoardColumn } from "./types";

/** Make order indices dense (0..N-1) and resync each card.columnId with its parent. */
export function normalizeColumns(columns: BoardColumn[]): BoardColumn[] {
  return columns.map((column, columnIndex) => ({
    ...column,
    order: columnIndex,
    cards: column.cards.map((card, cardIndex) => ({
      ...card,
      order: cardIndex,
      columnId: column.id,
    })),
  }));
}

/** Move a column from `from` to `to`. Pure. */
export function reorderColumns(
  columns: BoardColumn[],
  from: number,
  to: number,
): BoardColumn[] {
  const next = [...columns];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return normalizeColumns(next);
}

type DnDLocation = { droppableId: string; index: number };

/** Move a card across or within columns. Returns null if columns are missing. Pure. */
export function moveCard(
  columns: BoardColumn[],
  source: DnDLocation,
  destination: DnDLocation,
): BoardColumn[] | null {
  const sourceIdx = columns.findIndex((c) => c.id === source.droppableId);
  const destIdx = columns.findIndex((c) => c.id === destination.droppableId);
  if (sourceIdx === -1 || destIdx === -1) {
    return null;
  }

  const next = columns.map((c) => ({ ...c, cards: [...c.cards] }));
  const [movedCard] = next[sourceIdx].cards.splice(source.index, 1);
  next[destIdx].cards.splice(destination.index, 0, {
    ...movedCard,
    columnId: next[destIdx].id,
  });

  return normalizeColumns(next);
}
