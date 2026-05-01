"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createCardAction,
  createColumnAction,
  deleteCardAction,
  deleteColumnAction,
  updateCardAction,
  updateColumnAction,
} from "@/app/actions/board";
import type { BoardCard, BoardColumn } from "@/lib/types";

export type CardModalState =
  | { open: true; mode: "create"; initialColumnId: string }
  | { open: true; mode: "edit"; card: BoardCard }
  | { open: false };

export type ColumnModalState =
  | { open: true; mode: "create" }
  | { open: true; mode: "edit"; column: BoardColumn }
  | { open: false };

export type DeleteTarget =
  | { kind: "card"; card: BoardCard }
  | { kind: "column"; column: BoardColumn };

export type CardSubmitPayload = {
  title: string;
  description: string;
  columnId: string;
};

/**
 * Owns all 3 modal states (card / column / confirm delete) and the bridges
 * to server actions. The board orchestrator only triggers and renders.
 */
export function useBoardModals() {
  const router = useRouter();
  const [cardModal, setCardModal] = useState<CardModalState>({ open: false });
  const [columnModal, setColumnModal] = useState<ColumnModalState>({ open: false });
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  return {
    cardModal,
    columnModal,
    deleteTarget,

    openCreateCard: (columnId: string) =>
      setCardModal({ open: true, mode: "create", initialColumnId: columnId }),
    openEditCard: (card: BoardCard) =>
      setCardModal({ open: true, mode: "edit", card }),
    closeCardModal: () => setCardModal({ open: false }),

    openCreateColumn: () => setColumnModal({ open: true, mode: "create" }),
    openEditColumn: (column: BoardColumn) =>
      setColumnModal({ open: true, mode: "edit", column }),
    closeColumnModal: () => setColumnModal({ open: false }),

    askDeleteCard: (card: BoardCard) =>
      setDeleteTarget({ kind: "card", card }),
    askDeleteColumn: (column: BoardColumn) =>
      setDeleteTarget({ kind: "column", column }),
    cancelDelete: () => setDeleteTarget(null),

    async submitCard(payload: CardSubmitPayload) {
      if (!cardModal.open) return;
      if (cardModal.mode === "create") {
        await createCardAction(payload);
      } else {
        await updateCardAction(cardModal.card.id, payload);
      }
      router.refresh();
    },

    async submitColumn(title: string) {
      if (!columnModal.open) return;
      if (columnModal.mode === "create") {
        await createColumnAction(title);
      } else {
        await updateColumnAction(columnModal.column.id, title);
      }
      router.refresh();
    },

    async confirmDelete() {
      if (!deleteTarget) return;
      if (deleteTarget.kind === "card") {
        await deleteCardAction(deleteTarget.card.id);
      } else {
        await deleteColumnAction(deleteTarget.column.id);
      }
      setDeleteTarget(null);
      router.refresh();
    },
  };
}
