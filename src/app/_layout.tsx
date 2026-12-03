import { Tabs } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { SymbolView } from "expo-symbols";

import { initializeDatabase } from "@/database/database";

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="fairshare.db" onInit={initializeDatabase}>
      <Tabs>
        <Tabs.Screen name="index" options={{ title: "Dashboard" }} />
        <Tabs.Screen
          name="transactions"
          options={{
            title: "Transactions",
            tabBarIcon: ({ color, size }) => (
              <SymbolView
                name={{
                  ios: "plus.circle.fill",
                  android: "add_circle",
                  web: "add_circle",
                }}
                tintColor={color}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="budgets"
          options={{
            title: "Budgets",
            tabBarIcon: ({ color, size }) => (
              <SymbolView
                name={{
                  ios: "wallet.pass.fill",
                  android: "account_balance_wallet",
                  web: "account_balance_wallet",
                }}
                tintColor={color}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen name="reports" options={{ title: "Reports" }} />
      </Tabs>
    </SQLiteProvider>
  );
}
