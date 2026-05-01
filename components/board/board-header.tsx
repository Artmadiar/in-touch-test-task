"use client";

import { logoutAction } from "@/app/actions/auth";

type BoardHeaderProps = {
  onAddColumn: () => void;
};

export function BoardHeader({ onAddColumn }: BoardHeaderProps) {
  return (
    <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-2xl font-bold text-zinc-900">Kanban Board</h1>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onAddColumn}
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
  );
}
