import type { SQLiteDatabase } from 'expo-sqlite';

import type { Budget } from './types';

export type NewBudget = {
  month: string;
  categoryId: number;
  amount: number;
};

export function getBudgets(database: SQLiteDatabase) {
  return database.getAllAsync<Budget>(
    'SELECT * FROM budgets ORDER BY month DESC, category_id'
  );
}

export function saveBudget(database: SQLiteDatabase, budget: NewBudget) {
  return database.runAsync(
    'INSERT INTO budgets (month, category_id, amount) VALUES (?, ?, ?) ON CONFLICT(month, category_id) DO UPDATE SET amount = excluded.amount',
    budget.month,
    budget.categoryId,
    budget.amount
  );
}

export function deleteBudget(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM budgets WHERE id = ?', id);
}
