"use client";

import { useState } from "react";
import { type BoardCard } from "@/lib/types";

export type CardColumnOption = {
  id: string;
  title: string;
};

function pickInitialColumnId(
  mode: "create" | "edit",
  card: BoardCard | undefined,
  initialColumnId: string | undefined,
  columns: CardColumnOption[],
): string {
  const ids = new Set(columns.map((c) => c.id));
  if (mode === "edit" && card?.columnId && ids.has(card.columnId)) {
    return card.columnId;
  }
  if (mode === "create" && initialColumnId && ids.has(initialColumnId)) {
    return initialColumnId;
  }
  return columns[0]?.id ?? "";
}

type CardModalProps = {
  open: boolean;
  mode: "create" | "edit";
  columns: CardColumnOption[];
  initialColumnId?: string;
  card?: BoardCard;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    description: string;
    columnId: string;
  }) => Promise<void>;
};

export function CardModal({
  open,
  mode,
  columns,
  initialColumnId,
  card,
  onClose,
  onSubmit,
}: CardModalProps) {
  const [title, setTitle] = useState(card?.title ?? "");
  const [description, setDescription] = useState(card?.description ?? "");
  const [columnId, setColumnId] = useState(() =>
    pickInitialColumnId(mode, card, initialColumnId, columns),
  );
  const [pending, setPending] = useState(false);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !columnId) {
      return;
    }

    setPending(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        columnId,
      });
      onClose();
    } finally {
      setPending(false);
    }
  }

  const canSubmit = columns.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-semibold text-zinc-900">
          {mode === "create" ? "New card" : "Edit card"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-1">
            <label htmlFor="card-column" className="text-sm font-medium text-zinc-700">
              Column
            </label>
            <select
              id="card-column"
              value={columnId}
              onChange={(event) => setColumnId(event.target.value)}
              disabled={!canSubmit}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none ring-indigo-500 focus:ring-2 disabled:bg-zinc-100 disabled:text-zinc-500"
            >
              {columns.length === 0 ? (
                <option value="">No columns</option>
              ) : (
                columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="card-title" className="text-sm font-medium text-zinc-700">
              Title
            </label>
            <input
              id="card-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none placeholder:text-zinc-400 ring-indigo-500 focus:ring-2"
              placeholder="e.g. Cheddar cheese"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="card-description" className="text-sm font-medium text-zinc-700">
              Description
            </label>
            <textarea
              id="card-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none placeholder:text-zinc-400 ring-indigo-500 focus:ring-2"
              placeholder="Card notes"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending || !canSubmit || !columnId}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {pending ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
