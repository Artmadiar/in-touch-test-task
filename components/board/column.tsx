"use client";

import { Droppable, Draggable } from "@hello-pangea/dnd";
import type { ComponentProps, MouseEvent as ReactMouseEvent } from "react";
import { CardItem } from "./card";
import { CloseIcon, PencilIcon, PlusIcon } from "./icons";
import type { BoardCard, BoardColumn } from "@/lib/types";

type ColumnProps = {
  column: BoardColumn;
  index: number;
  onCreateCard: (columnId: string) => void;
  onEditCard: (card: BoardCard) => void;
  onDeleteCard: (card: BoardCard) => void;
  onEditColumn: (column: BoardColumn) => void;
  onDeleteColumn: (column: BoardColumn) => void;
};

type IconButtonProps = ComponentProps<"button"> & {
  tone?: "default" | "danger";
};

const ICON_BUTTON_BASE =
  "inline-flex h-8 w-8 items-center justify-center rounded-md transition";

function IconButton({ tone = "default", className, ...rest }: IconButtonProps) {
  const colors =
    tone === "danger"
      ? "text-red-500 hover:bg-red-50 hover:text-red-700"
      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900";
  return (
    <button
      type="button"
      className={`${ICON_BUTTON_BASE} ${colors}${className ? ` ${className}` : ""}`}
      {...rest}
    />
  );
}

/** Stop a mousedown from reaching the column's drag handle. */
function stopDrag(event: ReactMouseEvent) {
  event.stopPropagation();
}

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
            <h3 className="truncate pr-2 text-sm font-semibold text-zinc-900">
              {column.title}
            </h3>
            <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-zinc-200/80 bg-white p-0.5 shadow-sm">
              <IconButton
                title="Add card"
                aria-label="Add card"
                onMouseDown={stopDrag}
                onClick={() => onCreateCard(column.id)}
              >
                <PlusIcon />
              </IconButton>
              <IconButton
                title="Rename column"
                aria-label="Rename column"
                onMouseDown={stopDrag}
                onClick={() => onEditColumn(column)}
              >
                <PencilIcon />
              </IconButton>
              <IconButton
                tone="danger"
                title="Delete column"
                aria-label="Delete column"
                onMouseDown={stopDrag}
                onClick={() => onDeleteColumn(column)}
              >
                <CloseIcon />
              </IconButton>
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
