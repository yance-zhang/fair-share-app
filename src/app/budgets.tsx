import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { deleteBudget, getBudgets, saveBudget } from "@/database/budgets";
import { getCategories } from "@/database/categories";
import { getTransactions } from "@/database/transactions";
import type { Budget, Category, ExpenseTransaction } from "@/database/types";

function getCurrentMonth() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${today.getFullYear()}-${month}`;
}

export default function BudgetsScreen() {
  const database = useSQLiteContext();
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<ExpenseTransaction[]>([]);
  const [month, setMonth] = useState(getCurrentMonth());
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        try {
          const [categoryRows, budgetRows, transactionRows] = await Promise.all(
            [
              getCategories(database),
              getBudgets(database),
              getTransactions(database),
            ],
          );
          setCategories(
            categoryRows.filter((category) => category.type === "expense"),
          );
          setBudgets(budgetRows);
          setTransactions(transactionRows);
        } catch {
          setError("Could not load budgets.");
        }
      }

      loadData();
    }, [database]),
  );

  const visibleBudgets = budgets.filter((budget) => budget.month === month);

  async function addBudget() {
    const amountValue = Number(amount);
    if (!/^\d{4}-\d{2}$/.test(month)) {
      setError("Enter a month in YYYY-MM format.");
      return;
    }
    if (!categoryId) {
      setError("Choose a category.");
      return;
    }
    if (!amount || !Number.isFinite(amountValue) || amountValue <= 0) {
      setError("Enter a budget greater than zero.");
      return;
    }

    try {
      await saveBudget(database, {
        month,
        categoryId: Number(categoryId),
        amount: amountValue,
      });
      const rows = await getBudgets(database);
      setBudgets(rows);
      setCategoryId("");
      setAmount("");
      setError("");
    } catch {
      setError("Could not save the budget.");
    }
  }

  async function removeBudget(id: number) {
    try {
      await deleteBudget(database, id);
      const rows = await getBudgets(database);
      setBudgets(rows);
    } catch {
      Alert.alert("Could not delete budget.");
    }
  }

  function getCategoryName(id: number) {
    return categories.find((category) => category.id === id)?.name ?? "Unknown";
  }

  function getSpentAmount(budget: Budget) {
    return transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          transaction.category_id === budget.category_id &&
          transaction.date.startsWith(budget.month),
      )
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

      <Text style={styles.eyebrow}>PLAN YOUR SPENDING</Text>
      <Text style={styles.title}>Budgets</Text>

      <View style={styles.formPanel}>
        <Text style={styles.panelTitle}>Set a budget</Text>
        <Text style={styles.formIntro}>Choose a monthly category limit.</Text>

        <Text style={styles.label}>Month</Text>
        <TextInput
          style={styles.input}
          value={month}
          onChangeText={setMonth}
          placeholder="YYYY-MM"
          placeholderTextColor="#66736d"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.row}>
          {categories.map((category) => (
            <Pressable
              key={category.id}
              style={[
                styles.choice,
                categoryId === String(category.id) && styles.selectedChoice,
              ]}
              onPress={() => setCategoryId(String(category.id))}
            >
              <Text
                style={
                  categoryId === String(category.id)
                    ? styles.selectedText
                    : styles.choiceText
                }
              >
                {category.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Monthly limit</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor="#66736d"
          keyboardType="decimal-pad"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.primaryButton} onPress={addBudget}>
          <Text style={styles.primaryButtonText}>Save budget</Text>
        </Pressable>
      </View>

      <View style={styles.listHeading}>
        <Text style={styles.panelTitle}>Monthly budgets</Text>
        <Text style={styles.monthLabel}>{month}</Text>
      </View>

      {visibleBudgets.length === 0 ? (
        <Text style={styles.emptyText}>No budgets for this month yet.</Text>
      ) : null}
      {visibleBudgets.map((budget) => {
        const spent = getSpentAmount(budget);
        const progress = Math.min((spent / budget.amount) * 100, 100);

        return (
          <View key={budget.id} style={styles.budgetItem}>
            <View style={styles.budgetLine}>
              <Text style={styles.categoryName}>
                {getCategoryName(budget.category_id)}
              </Text>
              <Text style={styles.budgetAmount}>
                ${spent.toFixed(2)} of ${budget.amount.toFixed(2)}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <View style={styles.budgetFooter}>
              <Text style={styles.monthLabel}>
                {Math.round(progress)}% used
              </Text>
              <Pressable onPress={() => removeBudget(budget.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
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
    gap: 8,
  },
  topbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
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
    marginBottom: 8,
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
  listHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 2,
  },
  monthLabel: {
    color: "#66736d",
    fontSize: 12,
  },
  emptyText: {
    paddingVertical: 12,
    color: "#66736d",
  },
  budgetItem: {
    padding: 14,
    gap: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce4df",
    borderRadius: 14,
  },
  budgetLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  categoryName: {
    color: "#202a27",
    fontSize: 14,
    fontWeight: "700",
  },
  budgetAmount: {
    color: "#66736d",
    fontSize: 13,
  },
  progressTrack: {
    height: 8,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: "#e8f1ec",
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2f6a56",
  },
  budgetFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteText: {
    color: "#66736d",
    fontSize: 13,
  },
});
