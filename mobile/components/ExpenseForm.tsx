import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { toLocalDateString } from "../lib/format";
import { PAYMENT_METHODS, type Category, type ExpenseInput } from "../lib/types";
import { AmountInput } from "./AmountInput";
import { CategorySelector } from "./CategorySelector";

interface Props {
  initialValues?: Partial<{
    amount: string;
    category: Category;
    merchant: string;
    note: string;
    paymentMethod: string;
    expenseDate: string;
  }>;
  submitLabel: string;
  autoFocusAmount?: boolean;
  onSubmit: (input: ExpenseInput) => Promise<void>;
}

export function ExpenseForm({
  initialValues,
  submitLabel,
  autoFocusAmount = false,
  onSubmit,
}: Props) {
  const [amountText, setAmountText] = useState(initialValues?.amount ?? "");
  const [category, setCategory] = useState<Category>(initialValues?.category ?? "Food");
  const [merchant, setMerchant] = useState(initialValues?.merchant ?? "");
  const [paymentMethod, setPaymentMethod] = useState(initialValues?.paymentMethod ?? "");
  const [note, setNote] = useState(initialValues?.note ?? "");
  const [expenseDate, setExpenseDate] = useState(
    initialValues?.expenseDate ?? toLocalDateString()
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSave() {
    setError(null);
    const amount = Number(amountText);
    if (!amountText || !Number.isFinite(amount) || amount <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate.trim())) {
      setError("Date must be in YYYY-MM-DD format.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        amount,
        category,
        merchant: merchant.trim() || null,
        paymentMethod: paymentMethod.trim() || null,
        note: note.trim() || null,
        expenseDate: expenseDate.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't save expense. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <AmountInput
          value={amountText}
          onChangeText={setAmountText}
          autoFocus={autoFocusAmount}
        />

        <View style={styles.section}>
          <Text style={styles.label}>Category</Text>
          <CategorySelector selected={category} onSelect={setCategory} />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Merchant (optional)</Text>
          <TextInput
            style={styles.input}
            value={merchant}
            onChangeText={setMerchant}
            placeholder="e.g. Dominos, Uber"
            placeholderTextColor="#9CA3AF"
            maxLength={100}
            returnKeyType="next"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Payment method (optional)</Text>
          <View style={styles.methodRow}>
            {PAYMENT_METHODS.map((method) => {
              const active = paymentMethod === method;
              return (
                <Pressable
                  key={method}
                  onPress={() => setPaymentMethod(active ? "" : method)}
                  style={[styles.methodChip, active && styles.methodChipActive]}
                >
                  <Text style={[styles.methodText, active && styles.methodTextActive]}>
                    {method}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Note (optional)</Text>
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="Add a short note"
            placeholderTextColor="#9CA3AF"
            maxLength={500}
            returnKeyType="done"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            value={expenseDate}
            onChangeText={setExpenseDate}
            placeholder="2026-12-27"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={10}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          onPress={handleSave}
          disabled={submitting}
          style={({ pressed }) => [
            styles.submitBtn,
            (pressed || submitting) && styles.submitBtnDisabled,
          ]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>{submitLabel}</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  container: {
    padding: 16,
    gap: 18,
    paddingBottom: 40,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: "#111827",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  methodRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  methodChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  methodChipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  methodText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  methodTextActive: {
    color: "#FFFFFF",
  },
  error: {
    color: "#DC2626",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  submitBtn: {
    backgroundColor: "#111827",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 6,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
});
