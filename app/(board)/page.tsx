import { Board } from "@/components/board/board";
import { prisma } from "@/lib/prisma";
import type { BoardColumn } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  const columns = await prisma.boardColumn.findMany({
    orderBy: { order: "asc" },
    select: {
      id: true,
      title: true,
      order: true,
      cards: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          order: true,
          columnId: true,
        },
      },
    },
  });

  return <Board initialColumns={columns satisfies BoardColumn[]} />;
}
