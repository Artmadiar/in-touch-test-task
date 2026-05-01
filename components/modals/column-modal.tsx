"use client";

import { useState } from "react";

type ColumnModalProps = {
  open: boolean;
  mode: "create" | "edit";
  initialTitle?: string;
  onClose: () => void;
  onSubmit: (title: string) => Promise<void>;
};

export function ColumnModal({
  open,
  mode,
  initialTitle,
  onClose,
  onSubmit,
}: ColumnModalProps) {
  const [title, setTitle] = useState(mode === "edit" ? (initialTitle ?? "") : "");
  const [pending, setPending] = useState(false);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    setPending(true);
    try {
      await onSubmit(title.trim());
      onClose();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
        <h2 className="text-lg font-semibold text-zinc-900">
          {mode === "create" ? "New column" : "Rename column"}
        </h2>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-sm font-medium text-zinc-700">Title</label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none placeholder:text-zinc-400 ring-indigo-500 focus:ring-2"
              placeholder="e.g. Backlog"
              autoFocus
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
              disabled={pending}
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
