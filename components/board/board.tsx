"use client";

import { DragDropContext, Droppable, type DropResult } from "@hello-pangea/dnd";
import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { persistBoardOrderAction } from "@/app/actions/board";
import { Column } from "./column";
import { BoardHeader } from "./board-header";
import { BoardModals } from "./board-modals";
import { useBoardModals } from "./use-board-modals";
import { moveCard, reorderColumns } from "@/lib/board-dnd";
import type { BoardColumn } from "@/lib/types";

type BoardProps = {
  initialColumns: BoardColumn[];
};

export function Board({ initialColumns }: BoardProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const modals = useBoardModals();

  // Source of truth — server snapshot via `initialColumns`. `applyOptimistic`
  // lets us preview a DnD move while the persist action runs inside a
  // transition; React seamlessly switches to fresh server data once
  // revalidation lands and reverts the preview if the action throws.
  const [columns, applyOptimistic] = useOptimistic<BoardColumn[]>(initialColumns);

  function onDragEnd({ source, destination, type }: DropResult) {
    if (!destination) {
      return;
    }

    const next =
      type === "COLUMN"
        ? reorderColumns(columns, source.index, destination.index)
        : moveCard(columns, source, destination);

    if (!next) {
      return;
    }

    startTransition(async () => {
      applyOptimistic(next);
      await persistBoardOrderAction({
        columns: next.map((column) => ({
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

  return (
    <main className="min-h-screen bg-zinc-100 p-4 md:p-6">
      <div className="mx-auto max-w-[1400px]">
        <BoardHeader onAddColumn={modals.openCreateColumn} />

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="board" direction="horizontal" type="COLUMN">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex gap-4 overflow-x-auto pb-4"
              >
                {columns.map((column, index) => (
                  <Column
                    key={column.id}
                    column={column}
                    index={index}
                    onCreateCard={modals.openCreateCard}
                    onEditCard={modals.openEditCard}
                    onDeleteCard={modals.askDeleteCard}
                    onEditColumn={modals.openEditColumn}
                    onDeleteColumn={modals.askDeleteColumn}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      <BoardModals modals={modals} columns={columns} />
    </main>
  );
}
