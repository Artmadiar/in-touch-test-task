"use client";

import { DragDropContext, Droppable, type DropResult } from "@hello-pangea/dnd";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import {
  createCardAction,
  createColumnAction,
  deleteCardAction,
  deleteColumnAction,
  persistBoardOrderAction,
  updateCardAction,
  updateColumnAction,
} from "@/app/actions/board";
import { Column } from "@/components/board/column";
import { CardModal } from "@/components/modals/card-modal";
import { ColumnModal } from "@/components/modals/column-modal";
import { ConfirmModal } from "@/components/modals/confirm-modal";
import { type BoardCard, type BoardColumn } from "@/lib/types";

type BoardProps = {
  initialColumns: BoardColumn[];
};

type CardModalState =
  | {
      mode: "create";
      open: true;
      initialColumnId: string;
    }
  | {
      mode: "edit";
      open: true;
      card: BoardCard;
    }
  | {
      open: false;
    };

type ColumnModalState =
  | {
      mode: "create";
      open: true;
    }
  | {
      mode: "edit";
      open: true;
      column: BoardColumn;
    }
  | {
      open: false;
    };

type DeleteTarget =
  | { kind: "card"; card: BoardCard }
  | { kind: "column"; column: BoardColumn };

function normalizeColumns(columns: BoardColumn[]): BoardColumn[] {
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

export function Board({ initialColumns }: BoardProps) {
  const router = useRouter();
  const [columns, setColumns] = useState<BoardColumn[]>(initialColumns);
  const [cardModal, setCardModal] = useState<CardModalState>({ open: false });
  const [columnModal, setColumnModal] = useState<ColumnModalState>({ open: false });
  /** Bump key so modal state resets cleanly on open */
  const [columnModalSession, setColumnModalSession] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColumns(initialColumns);
  }, [initialColumns]);

  const orderedColumns = useMemo(
    () =>
      [...columns]
        .sort((a, b) => a.order - b.order)
        .map((column) => ({
          ...column,
          cards: [...column.cards].sort((a, b) => a.order - b.order),
        })),
    [columns],
  );

  function persist(nextColumns: BoardColumn[]) {
    startTransition(async () => {
      await persistBoardOrderAction({
        columns: nextColumns.map((column) => ({
          id: column.id,
          order: column.order,
          cards: column.cards.map((card) => ({
            id: card.id,
            order: card.order,
            columnId: card.columnId,
          })),
        })),
      });
      router.refresh();
    });
  }

  function onDragEnd(result: DropResult) {
    const { source, destination, type } = result;
    if (!destination) {
      return;
    }

    if (type === "COLUMN") {
      const copy = [...orderedColumns];
      const [moved] = copy.splice(source.index, 1);
      copy.splice(destination.index, 0, moved);
      const normalized = normalizeColumns(copy);
      setColumns(normalized);
      persist(normalized);
      return;
    }

    const sourceColumn = orderedColumns.find((column) => column.id === source.droppableId);
    const destinationColumn = orderedColumns.find(
      (column) => column.id === destination.droppableId,
    );

    if (!sourceColumn || !destinationColumn) {
      return;
    }

    const nextColumns = orderedColumns.map((column) => ({
      ...column,
      cards: [...column.cards],
    }));

    const sourceIndex = nextColumns.findIndex((column) => column.id === sourceColumn.id);
    const destinationIndex = nextColumns.findIndex(
      (column) => column.id === destinationColumn.id,
    );

    const [movedCard] = nextColumns[sourceIndex].cards.splice(source.index, 1);
    nextColumns[destinationIndex].cards.splice(destination.index, 0, {
      ...movedCard,
      columnId: destinationColumn.id,
    });

    const normalized = normalizeColumns(nextColumns);
    setColumns(normalized);
    persist(normalized);
  }

  async function handleCardSubmit(payload: {
    title: string;
    description: string;
    columnId: string;
  }) {
    if (!cardModal.open) {
      return;
    }

    if (cardModal.mode === "create") {
      await createCardAction(payload);
    } else {
      await updateCardAction(cardModal.card.id, payload);
    }

    router.refresh();
  }

  async function handleColumnSubmit(title: string) {
    if (!columnModal.open) {
      return;
    }

    if (columnModal.mode === "create") {
      await createColumnAction(title);
    } else {
      await updateColumnAction(columnModal.column.id, title);
    }

    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) {
      return;
    }
    if (deleteTarget.kind === "card") {
      await deleteCardAction(deleteTarget.card.id);
    } else {
      await deleteColumnAction(deleteTarget.column.id);
    }
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-zinc-100 p-4 md:p-6">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-zinc-900">Kanban Board</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setColumnModalSession((s) => s + 1);
                setColumnModal({ mode: "create", open: true });
              }}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Add column
            </button>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Log out
              </button>
            </form>
          </div>
        </header>

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="board" direction="horizontal" type="COLUMN">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex gap-4 overflow-x-auto pb-4"
              >
                {orderedColumns.map((column, index) => (
                  <Column
                    key={column.id}
                    column={column}
                    index={index}
                    onCreateCard={(columnId) =>
                      setCardModal({ mode: "create", open: true, initialColumnId: columnId })
                    }
                    onEditCard={(card) => setCardModal({ mode: "edit", open: true, card })}
                    onDeleteCard={(c) => setDeleteTarget({ kind: "card", card: c })}
                    onEditColumn={(selectedColumn) => {
                      setColumnModalSession((s) => s + 1);
                      setColumnModal({ mode: "edit", open: true, column: selectedColumn });
                    }}
                    onDeleteColumn={(c) => setDeleteTarget({ kind: "column", column: c })}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

      </div>

      <CardModal
        key={
          cardModal.open
            ? cardModal.mode === "edit"
              ? `edit-${cardModal.card.id}`
              : `create-${cardModal.initialColumnId}`
            : "card-closed"
        }
        open={cardModal.open}
        mode={cardModal.open ? cardModal.mode : "create"}
        initialColumnId={
          cardModal.open && cardModal.mode === "create"
            ? cardModal.initialColumnId
            : undefined
        }
        card={cardModal.open && cardModal.mode === "edit" ? cardModal.card : undefined}
        columns={orderedColumns.map((column) => ({ id: column.id, title: column.title }))}
        onClose={() => setCardModal({ open: false })}
        onSubmit={handleCardSubmit}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title={
          deleteTarget?.kind === "column"
            ? "Delete column?"
            : deleteTarget?.kind === "card"
              ? "Delete card?"
              : ""
        }
        message={
          deleteTarget?.kind === "column"
            ? `Column "${deleteTarget.column.title}" and all of its cards will be permanently deleted.`
            : deleteTarget?.kind === "card"
              ? `Card "${deleteTarget.card.title}" will be permanently deleted.`
              : ""
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <ColumnModal
        key={
          columnModal.open
            ? `${columnModalSession}-${
                columnModal.mode === "edit"
                  ? columnModal.column.id
                  : "new-column"
              }`
            : "column-closed"
        }
        open={columnModal.open}
        mode={columnModal.open ? columnModal.mode : "create"}
        initialTitle={
          columnModal.open && columnModal.mode === "edit" ? columnModal.column.title : ""
        }
        onClose={() => setColumnModal({ open: false })}
        onSubmit={handleColumnSubmit}
      />
    </main>
  );
}
