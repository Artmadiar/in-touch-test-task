"use client";

import { Droppable, Draggable } from "@hello-pangea/dnd";
import { CardItem } from "@/components/board/card";
import { type BoardCard, type BoardColumn } from "@/lib/types";

type ColumnProps = {
  column: BoardColumn;
  index: number;
  onCreateCard: (columnId: string) => void;
  onEditCard: (card: BoardCard) => void;
  onDeleteCard: (card: BoardCard) => void;
  onEditColumn: (column: BoardColumn) => void;
  onDeleteColumn: (column: BoardColumn) => void;
};

export function Column({
  column,
  index,
  onCreateCard,
  onEditCard,
  onDeleteCard,
  onEditColumn,
  onDeleteColumn,
}: ColumnProps) {
  return (
    <Draggable draggableId={column.id} index={index}>
      {(provided) => (
        <section
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="flex h-fit max-h-[calc(100vh-10rem)] w-[320px] flex-col rounded-xl border border-zinc-200 bg-zinc-50"
        >
          <header
            {...provided.dragHandleProps}
            className="flex items-center justify-between border-b border-zinc-200 px-3 py-2"
          >
            <h3 className="truncate pr-2 text-sm font-semibold text-zinc-900">{column.title}</h3>
            <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-zinc-200/80 bg-white p-0.5 shadow-sm">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onCreateCard(column.id);
                }}
                onMouseDown={(event) => event.stopPropagation()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                title="Add card"
                aria-label="Add card"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onEditColumn(column);
                }}
                onMouseDown={(event) => event.stopPropagation()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                title="Rename column"
                aria-label="Rename column"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 17l-4 1 1-4 11.5-11.5z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDeleteColumn(column);
                }}
                onMouseDown={(event) => event.stopPropagation()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-red-500 transition hover:bg-red-50 hover:text-red-700"
                title="Delete column"
                aria-label="Delete column"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </header>

          <Droppable droppableId={column.id} type="CARD">
            {(dropProvided, dropSnapshot) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className={`flex min-h-24 flex-col gap-2 overflow-y-auto p-3 ${
                  dropSnapshot.isDraggingOver ? "bg-indigo-50" : ""
                }`}
              >
                {column.cards.map((card, cardIndex) => (
                  <CardItem
                    key={card.id}
                    card={card}
                    index={cardIndex}
                    onEdit={onEditCard}
                    onDelete={onDeleteCard}
                  />
                ))}
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>
        </section>
      )}
    </Draggable>
  );
}
