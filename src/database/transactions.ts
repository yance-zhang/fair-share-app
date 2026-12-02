import type { SQLiteDatabase } from 'expo-sqlite';

import type { ExpenseTransaction, TransactionType } from './types';

export type NewTransaction = {
  type: TransactionType;
  amount: number;
  categoryId: number;
  date: string;
  note?: string;
};

export function getTransactions(database: SQLiteDatabase) {
  return database.getAllAsync<ExpenseTransaction>(
    'SELECT * FROM transactions ORDER BY date DESC, id DESC'
  );
}

export function addTransaction(
  database: SQLiteDatabase,
  transaction: NewTransaction
) {
  return database.runAsync(
    'INSERT INTO transactions (type, amount, category_id, date, note) VALUES (?, ?, ?, ?, ?)',
    transaction.type,
    transaction.amount,
    transaction.categoryId,
    transaction.date,
    transaction.note ?? null
  );
}

export function updateTransaction(
  database: SQLiteDatabase,
  id: number,
  transaction: NewTransaction
) {
  return database.runAsync(
    'UPDATE transactions SET type = ?, amount = ?, category_id = ?, date = ?, note = ? WHERE id = ?',
    transaction.type,
    transaction.amount,
    transaction.categoryId,
    transaction.date,
    transaction.note ?? null,
    id
  );
}

export function deleteTransaction(database: SQLiteDatabase, id: number) {
  return database.runAsync('DELETE FROM transactions WHERE id = ?', id);
}
