import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

export default function ReportsScreen() {
  const database = useSQLiteContext();
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<ExpenseTransaction[]>([]);
  const [monthInput, setMonthInput] = useState(getCurrentMonth());
  const [categoryInput, setCategoryInput] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        try {
          const [categoryRows, transactionRows] = await Promise.all([
            getCategories(database),
            getTransactions(database),
          ]);
          setCategories(categoryRows.filter((category) => category.type === "expense"));
          setTransactions(transactionRows);
        } catch {
          setError("Could not load report data.");
        }
      }

      loadData();
    }, [database]),
  );

  function applyFilters() {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthInput)) {
      setError("Enter a month in YYYY-MM format.");
      return;
    }

    setSelectedMonth(monthInput);
    setSelectedCategory(categoryInput);
    setError("");
  }

  const monthExpenses = transactions.filter(
    (transaction) =>
      transaction.type === "expense" &&
      transaction.date.startsWith(selectedMonth),
  );
  const totalExpenses = monthExpenses.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const visibleCategories = categories.filter(
    (category) =>
      selectedCategory === "" || category.id === Number(selectedCategory),
  );

  function getCategoryAmount(categoryId: number) {
    return monthExpenses
      .filter((transaction) => transaction.category_id === categoryId)
      .reduce((total, transaction) => total + transaction.amount, 0);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.topbar}>
        <Text style={styles.brand}>FairShare</Text>
        <Text style={styles.topbarLabel}>PERSONAL FINANCES</Text>
      </View>

      <Text style={styles.eyebrow}>UNDERSTAND YOUR SPENDING</Text>
      <Text style={styles.title}>Reports</Text>

      <View style={styles.formPanel}>
        <Text style={styles.panelTitle}>Report filters</Text>
        <Text style={styles.formIntro}>Choose a period and category.</Text>

        <Text style={styles.label}>Month</Text>
        <TextInput
          style={styles.input}
          value={monthInput}
          onChangeText={setMonthInput}
          placeholder="YYYY-MM"
          placeholderTextColor="#66736d"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.row}>
          <Pressable
            style={[
              styles.choice,
              categoryInput === "" && styles.selectedChoice,
            ]}
            onPress={() => setCategoryInput("")}
          >
            <Text
              style={categoryInput === "" ? styles.selectedText : styles.choiceText}
            >
              All categories
            </Text>
          </Pressable>
          {categories.map((category) => (
            <Pressable
              key={category.id}
              style={[
                styles.choice,
                categoryInput === String(category.id) && styles.selectedChoice,
              ]}
              onPress={() => setCategoryInput(String(category.id))}
            >
              <Text
                style={
                  categoryInput === String(category.id)
                    ? styles.selectedText
                    : styles.choiceText
                }
              >
                {category.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable style={styles.primaryButton} onPress={applyFilters}>
          <Text style={styles.primaryButtonText}>Apply filters</Text>
        </Pressable>
      </View>

      <View style={styles.totalCard}>
        <Text style={styles.eyebrow}>MONTHLY EXPENSES</Text>
        <Text style={styles.totalValue}>${totalExpenses.toFixed(2)}</Text>
        <Text style={styles.muted}>{selectedMonth}</Text>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.panelTitle}>Spending by category</Text>
      </View>

      {visibleCategories.map((category) => {
        const amount = getCategoryAmount(category.id);
        const percentage = totalExpenses === 0 ? 0 : (amount / totalExpenses) * 100;

        return (
          <View key={category.id} style={styles.reportItem}>
            <View style={styles.reportLine}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryAmount}>
                ${amount.toFixed(2)} · {Math.round(percentage)}%
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${Math.min(percentage, 100)}%` }]}
              />
            </View>
          </View>
        );
      })}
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
  formPanel: {
    padding: 18,
    gap: 8,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 14,
  },
  panelTitle: {
    color: "#202a27",
    fontSize: 16,
    fontWeight: "700",
  },
  formIntro: {
    marginBottom: 8,
    color: "#66736d",
    fontSize: 14,
  },
  label: {
    marginTop: 4,
    color: "#202a27",
    fontSize: 14,
    fontWeight: "700",
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    color: "#202a27",
    fontSize: 15,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  choice: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 8,
  },
  selectedChoice: {
    borderColor: "#2f6a56",
    backgroundColor: "#e8f1ec",
  },
  choiceText: {
    color: "#202a27",
  },
  selectedText: {
    color: "#2f6a56",
    fontWeight: "700",
  },
  primaryButton: {
    minHeight: 48,
    marginTop: 8,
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
  error: {
    color: "#b00020",
  },
  totalCard: {
    marginTop: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },
  totalValue: {
    marginTop: 4,
    color: "#202a27",
    fontSize: 27,
    fontWeight: "700",
  },
  muted: {
    marginTop: 4,
    color: "#66736d",
    fontSize: 13,
  },
  sectionHeading: {
    marginTop: 24,
    marginBottom: 10,
  },
  reportItem: {
    marginBottom: 8,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },
  reportLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  categoryName: {
    color: "#202a27",
    fontSize: 14,
    fontWeight: "700",
  },
  categoryAmount: {
    color: "#66736d",
    fontSize: 13,
  },
  progressTrack: {
    height: 7,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: "#e8f1ec",
  },
  progressFill: {
    height: 7,
    borderRadius: 4,
    backgroundColor: "#2f6a56",
  },
});
