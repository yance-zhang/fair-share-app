import type { SQLiteDatabase } from 'expo-sqlite';

import type { Category } from './types';

export function getCategories(database: SQLiteDatabase) {
  return database.getAllAsync<Category>(
    'SELECT id, name, type FROM categories ORDER BY name'
  );
}
