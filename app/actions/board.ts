"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const columnSchema = z.object({
  title: z.string().trim().min(1).max(120),
});

const cardSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(4000).default(""),
  columnId: z.string().min(1),
});

export async function createColumnAction(title: string) {
  const parsed = columnSchema.safeParse({ title });
  if (!parsed.success) {
    throw new Error("Provide a column title (1–120 characters)");
  }

  const order = await prisma.boardColumn.count();
  await prisma.boardColumn.create({
    data: {
      title: parsed.data.title,
      order,
    },
  });

  revalidatePath("/");
}

export async function updateColumnAction(columnId: string, title: string) {
  const parsed = columnSchema.safeParse({ title });
  if (!parsed.success) {
    throw new Error("Provide a column title (1–120 characters)");
  }

  await prisma.boardColumn.update({
    where: { id: columnId },
    data: { title: parsed.data.title },
  });

  revalidatePath("/");
}

export async function deleteColumnAction(columnId: string) {
  await prisma.boardColumn.delete({ where: { id: columnId } });
  await normalizeColumnOrder();
  revalidatePath("/");
}

export async function createCardAction(input: {
  title: string;
  description: string;
  columnId: string;
}) {
  const parsed = cardSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Check card title and description");
  }

  const order = await prisma.card.count({
    where: { columnId: parsed.data.columnId },
  });

  await prisma.card.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      columnId: parsed.data.columnId,
      order,
    },
  });

  revalidatePath("/");
}

export async function updateCardAction(
  cardId: string,
  input: { title: string; description: string; columnId: string },
) {
  const parsed = cardSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Check card title and description");
  }

  const current = await prisma.card.findUnique({ where: { id: cardId } });
  if (!current) {
    throw new Error("Card not found");
  }

  let nextOrder = current.order;
  if (current.columnId !== parsed.data.columnId) {
    nextOrder = await prisma.card.count({
      where: { columnId: parsed.data.columnId },
    });
  }

  await prisma.card.update({
    where: { id: cardId },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      columnId: parsed.data.columnId,
      order: nextOrder,
    },
  });

  if (current.columnId !== parsed.data.columnId) {
    await normalizeCardOrder(current.columnId);
    await normalizeCardOrder(parsed.data.columnId);
  } else {
    await normalizeCardOrder(current.columnId);
  }

  revalidatePath("/");
}

export async function deleteCardAction(cardId: string) {
  const current = await prisma.card.findUnique({ where: { id: cardId } });
  if (!current) {
    return;
  }

  await prisma.card.delete({ where: { id: cardId } });
  await normalizeCardOrder(current.columnId);
  revalidatePath("/");
}

const orderPayloadSchema = z.object({
  columns: z.array(
    z.object({
      id: z.string(),
      order: z.number().int().nonnegative(),
      cards: z.array(
        z.object({
          id: z.string(),
          order: z.number().int().nonnegative(),
          columnId: z.string(),
        }),
      ),
    }),
  ),
});

export async function persistBoardOrderAction(payload: unknown) {
  const parsed = orderPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error("Invalid board order payload");
  }

  const { columns } = parsed.data;

  await prisma.$transaction(async (tx) => {
    for (const column of columns) {
      await tx.boardColumn.update({
        where: { id: column.id },
        data: { order: column.order },
      });

      for (const card of column.cards) {
        await tx.card.update({
          where: { id: card.id },
          data: {
            order: card.order,
            columnId: card.columnId,
          },
        });
      }
    }
  });

  revalidatePath("/");
}

async function normalizeColumnOrder() {
  const columns = await prisma.boardColumn.findMany({
    orderBy: { order: "asc" },
  });

  await prisma.$transaction(
    columns.map((column, index) =>
      prisma.boardColumn.update({
        where: { id: column.id },
        data: { order: index },
      }),
    ),
  );
}

async function normalizeCardOrder(columnId: string) {
  const cards = await prisma.card.findMany({
    where: { columnId },
    orderBy: { order: "asc" },
  });

  await prisma.$transaction(
    cards.map((card, index) =>
      prisma.card.update({
        where: { id: card.id },
        data: { order: index },
      }),
    ),
  );
}
