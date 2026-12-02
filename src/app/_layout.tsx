import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

import { initializeDatabase } from '@/database/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="fairshare.db" onInit={initializeDatabase}>
      <Tabs>
        <Tabs.Screen name="index" options={{ title: 'Dashboard' }} />
        <Tabs.Screen name="transactions" options={{ title: 'Transactions' }} />
        <Tabs.Screen name="budgets" options={{ title: 'Budgets' }} />
        <Tabs.Screen name="reports" options={{ title: 'Reports' }} />
      </Tabs>
    </SQLiteProvider>
  );
}
