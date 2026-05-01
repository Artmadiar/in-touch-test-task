"use client";

import { CardModal } from "@/components/modals/card-modal";
import { ColumnModal } from "@/components/modals/column-modal";
import { ConfirmModal } from "@/components/modals/confirm-modal";
import type { BoardColumn } from "@/lib/types";
import type { useBoardModals } from "./use-board-modals";

type BoardModalsProps = {
  modals: ReturnType<typeof useBoardModals>;
  columns: BoardColumn[];
};

/**
 * Fresh state on every open is achieved via React `key` — closing changes the
 * key to a sentinel which forces unmount, so the next open mounts a clean form.
 */
export function BoardModals({ modals, columns }: BoardModalsProps) {
  const {
    cardModal,
    columnModal,
    deleteTarget,
    closeCardModal,
    closeColumnModal,
    cancelDelete,
    submitCard,
    submitColumn,
    confirmDelete,
  } = modals;

  const cardKey = cardModal.open
    ? cardModal.mode === "edit"
      ? `edit-${cardModal.card.id}`
      : `create-${cardModal.initialColumnId}`
    : "card-closed";

  const columnKey = columnModal.open
    ? columnModal.mode === "edit"
      ? `edit-${columnModal.column.id}`
      : "create-column"
    : "column-closed";

  return (
    <>
      <CardModal
        key={cardKey}
        open={cardModal.open}
        mode={cardModal.open ? cardModal.mode : "create"}
        initialColumnId={
          cardModal.open && cardModal.mode === "create"
            ? cardModal.initialColumnId
            : undefined
        }
        card={cardModal.open && cardModal.mode === "edit" ? cardModal.card : undefined}
        columns={columns.map((c) => ({ id: c.id, title: c.title }))}
        onClose={closeCardModal}
        onSubmit={submitCard}
      />

      <ColumnModal
        key={columnKey}
        open={columnModal.open}
        mode={columnModal.open ? columnModal.mode : "create"}
        initialTitle={
          columnModal.open && columnModal.mode === "edit"
            ? columnModal.column.title
            : ""
        }
        onClose={closeColumnModal}
        onSubmit={submitColumn}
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
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </>
  );
}
