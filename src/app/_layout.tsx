import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SQLiteProvider } from "expo-sqlite";
import { SafeAreaView } from "react-native-safe-area-context";

import { initializeDatabase } from "@/database/database";

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="fairshare.db" onInit={initializeDatabase}>
      <SafeAreaView
        edges={["top"]}
        style={{ flex: 1, backgroundColor: "#f5f7f5" }}
      >
        <Tabs
          screenOptions={{
            headerShown: false,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: "Dashboard",
              tabBarIcon: ({ color, size }) => (
                <SymbolView
                  name={{ ios: "house.fill", android: "home", web: "home" }}
                  tintColor={color}
                  size={size}
                />
              ),
            }}
          />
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
          <Tabs.Screen
            name="reports"
            options={{
              title: "Reports",
              tabBarIcon: ({ color, size }) => (
                <SymbolView
                  name={{
                    ios: "chart.bar.fill",
                    android: "bar_chart",
                    web: "bar_chart",
                  }}
                  tintColor={color}
                  size={size}
                />
              ),
            }}
          />
        </Tabs>
      </SafeAreaView>
    </SQLiteProvider>
  );
}
