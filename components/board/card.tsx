"use client";

import { Draggable } from "@hello-pangea/dnd";
import { type BoardCard } from "@/lib/types";

type CardProps = {
  card: BoardCard;
  index: number;
  onEdit: (card: BoardCard) => void;
  onDelete: (card: BoardCard) => void;
};

export function CardItem({ card, index, onEdit, onDelete }: CardProps) {
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group relative cursor-grab rounded-lg border bg-white p-3 shadow-sm transition active:cursor-grabbing ${
            snapshot.isDragging ? "rotate-1 border-indigo-400" : "border-zinc-200"
          }`}
          onClick={() => onEdit(card)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onEdit(card);
            }
          }}
          role="button"
          tabIndex={0}
        >
          <div className="absolute right-2 top-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(card);
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              title="Delete card"
              aria-label="Delete card"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <h4 className="pr-10 text-sm font-semibold text-zinc-900">{card.title}</h4>
          <p className="mt-2 text-sm text-zinc-600">{card.description || "No description"}</p>
        </article>
      )}
    </Draggable>
  );
}
