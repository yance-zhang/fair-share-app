import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { getCategories } from "@/database/categories";
import {
  addTransaction,
  deleteTransaction,
  getTransactions,
  NewTransaction,
  updateTransaction,
} from "@/database/transactions";
import type {
  Category,
  ExpenseTransaction,
  TransactionType,
} from "@/database/types";

function getToday() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

export default function TransactionsScreen() {
  const database = useSQLiteContext();
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<ExpenseTransaction[]>([]);
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(getToday());
  const [note, setNote] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories(database).then(setCategories);
    getTransactions(database).then(setTransactions);
  }, [database]);

  const visibleCategories = categories.filter(
    (category) => category.type === type,
  );

  function clearForm() {
    setType("expense");
    setAmount("");
    setCategoryId("");
    setDate(getToday());
    setNote("");
    setEditingId(null);
    setError("");
  }

  async function refreshTransactions() {
    const rows = await getTransactions(database);
    setTransactions(rows);
  }

  async function saveTransaction() {
    const amountValue = Number(amount);
    if (!amount || !Number.isFinite(amountValue) || amountValue <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (!categoryId) {
      setError("Choose a category.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError("Enter a date in YYYY-MM-DD format.");
      return;
    }

    const transaction: NewTransaction = {
      type,
      amount: amountValue,
      categoryId: Number(categoryId),
      date,
      note: note.trim(),
    };

    try {
      if (editingId === null) {
        await addTransaction(database, transaction);
      } else {
        await updateTransaction(database, editingId, transaction);
      }
      await refreshTransactions();
      clearForm();
    } catch {
      setError("Could not save the transaction.");
    }
  }

  function editTransaction(transaction: ExpenseTransaction) {
    setType(transaction.type);
    setAmount(String(transaction.amount));
    setCategoryId(String(transaction.category_id));
    setDate(transaction.date);
    setNote(transaction.note ?? "");
    setEditingId(transaction.id);
    setError("");
  }

  async function removeTransaction(id: number) {
    try {
      await deleteTransaction(database, id);
      await refreshTransactions();
    } catch {
      Alert.alert("Could not delete transaction.");
    }
  }

  function getCategoryName(id: number) {
    return categories.find((category) => category.id === id)?.name ?? "Unknown";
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

      <Text style={styles.eyebrow}>YOUR ACTIVITY</Text>
      <Text style={styles.title}>Transactions</Text>

      <View style={styles.formPanel}>
        <Text style={styles.panelTitle}>
          {editingId === null ? "New transaction" : "Edit transaction"}
        </Text>
        <Text style={styles.formIntro}>Enter the details below.</Text>

        <Text style={styles.label}>Type</Text>
        <View style={styles.row}>
          <Pressable
            style={[styles.choice, type === "expense" && styles.selectedChoice]}
            onPress={() => {
              setType("expense");
              setCategoryId("");
            }}
          >
            <Text style={type === "expense" ? styles.selectedText : styles.choiceText}>
              Expense
            </Text>
          </Pressable>
          <Pressable
            style={[styles.choice, type === "income" && styles.selectedChoice]}
            onPress={() => {
              setType("income");
              setCategoryId("");
            }}
          >
            <Text style={type === "income" ? styles.selectedText : styles.choiceText}>
              Income
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor="#66736d"
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.row}>
          {visibleCategories.map((category) => (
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

        <Text style={styles.label}>Date</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#66736d"
        />

        <Text style={styles.label}>
          Note <Text style={styles.optional}>Optional</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="Add a short note"
          placeholderTextColor="#66736d"
          maxLength={60}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.primaryButton} onPress={saveTransaction}>
          <Text style={styles.primaryButtonText}>
            {editingId === null ? "Save transaction" : "Update transaction"}
          </Text>
        </Pressable>
        {editingId !== null ? (
          <Pressable style={styles.cancelButton} onPress={clearForm}>
            <Text style={styles.accentText}>Cancel editing</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.listHeading}>
        <Text style={styles.panelTitle}>Recent transactions</Text>
      </View>

      {transactions.length === 0 ? (
        <Text style={styles.emptyText}>No transactions yet.</Text>
      ) : null}
      {transactions.map((transaction) => (
        <View key={transaction.id} style={styles.transaction}>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionName}>
              {transaction.note || getCategoryName(transaction.category_id)}
            </Text>
            <Text style={styles.transactionDetail}>
              {getCategoryName(transaction.category_id)} · {transaction.date}
            </Text>
            <Text
              style={
                transaction.type === "income"
                  ? styles.incomeAmount
                  : styles.transactionAmount
              }
            >
              {transaction.type === "income" ? "+" : "−"}$
              {transaction.amount.toFixed(2)}
            </Text>
          </View>
          <View style={styles.actions}>
            <Pressable onPress={() => editTransaction(transaction)}>
              <Text style={styles.accentText}>Edit</Text>
            </Pressable>
            <Pressable onPress={() => removeTransaction(transaction.id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        </View>
      ))}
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
  optional: {
    color: "#66736d",
    fontSize: 12,
    fontWeight: "400",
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
  cancelButton: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    color: "#b00020",
  },
  listHeading: {
    marginTop: 16,
    marginBottom: 2,
  },
  emptyText: {
    paddingVertical: 12,
    color: "#66736d",
  },
  transaction: {
    flexDirection: "row",
    justifyContent: "space-between",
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
    fontWeight: "600",
  },
  transactionDetail: {
    color: "#66736d",
    fontSize: 12,
  },
  transactionAmount: {
    color: "#202a27",
    fontSize: 14,
    fontWeight: "700",
  },
  incomeAmount: {
    color: "#2f6a56",
    fontSize: 14,
    fontWeight: "700",
  },
  actions: {
    justifyContent: "center",
    gap: 12,
  },
  accentText: {
    color: "#2f6a56",
    fontWeight: "700",
  },
  deleteText: {
    color: "#66736d",
  },
});
