export type BoardCard = {
  id: string;
  title: string;
  description: string;
  order: number;
  columnId: string;
};

export type BoardColumn = {
  id: string;
  title: string;
  order: number;
  cards: BoardCard[];
};
