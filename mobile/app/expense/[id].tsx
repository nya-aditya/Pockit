import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ExpenseForm } from "../../components/ExpenseForm";
import { deleteExpense, getExpense, updateExpense } from "../../lib/api";
import { formatDisplayDate, formatINR } from "../../lib/format";
import { CATEGORY_META, type Expense } from "../../lib/types";

export default function ExpenseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    getExpense(id)
      .then((data) => {
        if (active) setExpense(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Couldn't load expense.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  function confirmDelete() {
    if (!expense) return;
    Alert.alert("Delete Expense", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteExpense(expense.id);
            router.back();
          } catch (err) {
            Alert.alert(
              "Error",
              err instanceof Error ? err.message : "Couldn't delete expense."
            );
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#111827" />
      </View>
    );
  }

  if (error || !expense) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? "Expense not found."}</Text>
      </View>
    );
  }

  if (editing) {
    return (
      <ExpenseForm
        submitLabel="Update Expense"
        initialValues={{
          amount: expense.amount,
          category: expense.category,
          merchant: expense.merchant ?? "",
          paymentMethod: expense.paymentMethod ?? "",
          note: expense.note ?? "",
          expenseDate: expense.expenseDate,
        }}
        onSubmit={async (input) => {
          const updated = await updateExpense(expense.id, input);
          setExpense(updated);
          setEditing(false);
        }}
      />
    );
  }

  const meta = CATEGORY_META[expense.category] ?? CATEGORY_META.Other;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={[styles.badge, { backgroundColor: meta.bg }]}>
          <Text style={styles.emoji}>{meta.emoji}</Text>
        </View>
        <Text style={styles.category}>{expense.category}</Text>
        <Text style={styles.amount}>{formatINR(expense.amount)}</Text>
      </View>

      <View style={styles.detailsCard}>
        <DetailRow label="Date" value={formatDisplayDate(expense.expenseDate)} />
        <DetailRow label="Merchant" value={expense.merchant ?? "—"} />
        <DetailRow label="Payment Method" value={expense.paymentMethod ?? "—"} />
        <DetailRow label="Note" value={expense.note ?? "—"} last />
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.85 }]}
          onPress={() => setEditing(true)}
        >
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.85 }]}
          onPress={confirmDelete}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function DetailRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.detailRow, !last && styles.detailBorder]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  content: {
    padding: 16,
    gap: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F6F7FB",
  },
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 30,
  },
  category: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },
  amount: {
    fontSize: 40,
    fontWeight: "800",
    color: "#111827",
    fontVariant: ["tabular-nums"],
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  detailRow: {
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  detailBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  detailLabel: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  detailValue: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    fontWeight: "600",
    textAlign: "right",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  editBtn: {
    flex: 1,
    backgroundColor: "#111827",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  editText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  deleteText: {
    color: "#DC2626",
    fontSize: 16,
    fontWeight: "700",
  },
  error: {
    color: "#DC2626",
    fontSize: 15,
    textAlign: "center",
  },
});
