import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { getSeedPassword, getSeedUsername } from "../lib/seed-defaults";

const prisma = new PrismaClient();

const DEFAULT_CARDS = [
  { title: "сыр чеддер", description: "" },
  { title: "лосось в банке", description: "" },
  { title: "сироп клюквенный", description: "" },
] as const;

/** Три колонки, в каждой три типовые карточки (ТЗ). */
const SEED_COLUMNS = [
  { title: "Backlog", order: 0, cards: DEFAULT_CARDS },
  { title: "В процессе", order: 1, cards: DEFAULT_CARDS },
  { title: "Сделано", order: 2, cards: DEFAULT_CARDS },
] as const;

async function seedUser() {
  const username = getSeedUsername();
  const password = getSeedPassword();
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });
}

async function ensureColumn(seed: (typeof SEED_COLUMNS)[number]) {
  let column = await prisma.boardColumn.findFirst({
    where: { title: seed.title },
  });
  if (!column) {
    column = await prisma.boardColumn.create({
      data: {
        title: seed.title,
        order: seed.order,
      },
    });
  }
  for (const card of seed.cards) {
    const existing = await prisma.card.findFirst({
      where: { columnId: column.id, title: card.title },
    });
    if (existing) {
      continue;
    }
    const order = await prisma.card.count({ where: { columnId: column.id } });
    await prisma.card.create({
      data: {
        title: card.title,
        description: card.description ?? "",
        order,
        columnId: column.id,
      },
    });
  }
}

async function main() {
  await seedUser();
  for (const column of SEED_COLUMNS) {
    await ensureColumn(column);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
