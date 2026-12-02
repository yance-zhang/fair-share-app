import type { SQLiteDatabase } from 'expo-sqlite';

const databaseVersion = 1;

export async function initializeDatabase(database: SQLiteDatabase) {
  const result = await database.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );

  if ((result?.user_version ?? 0) >= databaseVersion) {
    return;
  }

  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      UNIQUE (name, type)
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      amount REAL NOT NULL CHECK (amount > 0),
      category_id INTEGER NOT NULL REFERENCES categories(id),
      date TEXT NOT NULL,
      note TEXT
    );
    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY NOT NULL,
      month TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      amount REAL NOT NULL CHECK (amount > 0),
      UNIQUE (month, category_id)
    );
  `);

  const categories = [
    ['Food', 'expense'],
    ['Transport', 'expense'],
    ['Housing', 'expense'],
    ['Other', 'expense'],
    ['Salary', 'income'],
  ];

  for (const [name, type] of categories) {
    await database.runAsync(
      'INSERT OR IGNORE INTO categories (name, type) VALUES (?, ?)',
      name,
      type
    );
  }

  await database.execAsync(`PRAGMA user_version = ${databaseVersion}`);
}
