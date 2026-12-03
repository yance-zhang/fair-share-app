import { useCallback, useState } from "react";
import { Link, useFocusEffect } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSQLiteContext } from "expo-sqlite";

import { getCategories } from "@/database/categories";
import { getTransactions } from "@/database/transactions";
import type { Category, ExpenseTransaction } from "@/database/types";

function getCurrentMonth() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${today.getFullYear()}-${month}`;
}

export default function DashboardScreen() {
  const database = useSQLiteContext();
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<ExpenseTransaction[]>([]);
  const month = getCurrentMonth();

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        const [categoryRows, transactionRows] = await Promise.all([
          getCategories(database),
          getTransactions(database),
        ]);
        setCategories(categoryRows);
        setTransactions(transactionRows);
      }

      loadData();
    }, [database]),
  );

  const monthlyTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(month),
  );
  const income = monthlyTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = monthlyTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const recentTransactions = transactions.slice(0, 3);

  function getCategoryName(id: number) {
    return categories.find((category) => category.id === id)?.name ?? "Unknown";
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
      <View style={styles.topbar}>
        <Text style={styles.brand}>FairShare</Text>
        <Text style={styles.topbarLabel}>PERSONAL FINANCES</Text>
      </View>

      <Text style={styles.eyebrow}>MONTHLY OVERVIEW</Text>
      <Text style={styles.title}>Dashboard</Text>

      <View style={styles.balanceCard}>
        <Text style={styles.cardLabel}>MONTHLY BALANCE</Text>
        <Text style={styles.balance}>${(income - expenses).toFixed(2)}</Text>
        <Text style={styles.muted}>{month} income minus expenses</Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>INCOME</Text>
          <Text style={styles.summaryValue}>${income.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.cardLabel}>EXPENSES</Text>
          <Text style={styles.summaryValue}>${expenses.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Recent activity</Text>
        <Link href="/transactions" style={styles.link}>
          View all
        </Link>
      </View>

      {recentTransactions.length === 0 ? (
        <Text style={styles.muted}>No transactions yet.</Text>
      ) : null}
      {recentTransactions.map((transaction) => (
        <View key={transaction.id} style={styles.transactionRow}>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionName}>
              {transaction.note || getCategoryName(transaction.category_id)}
            </Text>
            <Text style={styles.transactionDetail}>
              {getCategoryName(transaction.category_id)} · {transaction.date}
            </Text>
          </View>
          <Text
            style={
              transaction.type === "income"
                ? styles.incomeAmount
                : styles.expenseAmount
            }
          >
            {transaction.type === "income" ? "+" : "−"}$
            {transaction.amount.toFixed(2)}
          </Text>
        </View>
      ))}

      <Link href="/transactions" asChild>
        <Pressable style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Add a transaction</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: "#f5f7f5",
  },
  page: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  topbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  brand: {
    color: "#202a27",
    fontSize: 19,
    fontWeight: "700",
  },
  topbarLabel: {
    color: "#66736d",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  eyebrow: {
    marginBottom: 2,
    color: "#66736d",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: {
    marginBottom: 18,
    color: "#202a27",
    fontSize: 27,
    fontWeight: "700",
  },
  balanceCard: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#e8f1ec",
  },
  cardLabel: {
    color: "#66736d",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  balance: {
    marginTop: 6,
    color: "#202a27",
    fontSize: 30,
    fontWeight: "700",
  },
  muted: {
    marginTop: 4,
    color: "#66736d",
    fontSize: 14,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
    marginBottom: 26,
  },
  summaryCard: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },
  summaryValue: {
    marginTop: 6,
    color: "#202a27",
    fontSize: 18,
    fontWeight: "700",
  },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    color: "#202a27",
    fontSize: 16,
    fontWeight: "700",
  },
  link: {
    color: "#2f6a56",
    fontSize: 14,
    fontWeight: "700",
  },
  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#dce4df",
  },
  transactionInfo: {
    flex: 1,
    gap: 4,
  },
  transactionName: {
    color: "#202a27",
    fontSize: 15,
  },
  transactionDetail: {
    color: "#66736d",
    fontSize: 12,
  },
  expenseAmount: {
    color: "#202a27",
    fontWeight: "700",
  },
  incomeAmount: {
    color: "#2f6a56",
    fontWeight: "700",
  },
  primaryButton: {
    minHeight: 48,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#2f6a56",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
