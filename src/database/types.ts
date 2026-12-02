export type TransactionType = 'income' | 'expense';

export type Category = {
  id: number;
  name: string;
  type: TransactionType;
};

export type ExpenseTransaction = {
  id: number;
  type: TransactionType;
  amount: number;
  category_id: number;
  date: string;
  note: string | null;
};

export type Budget = {
  id: number;
  month: string;
  category_id: number;
  amount: number;
};
