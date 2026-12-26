import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatINR } from "../lib/format";
import { CATEGORY_META, type Expense } from "../lib/types";

interface Props {
  expense: Expense;
  onPress: () => void;
}

export function ExpenseCard({ expense, onPress }: Props) {
  const meta = CATEGORY_META[expense.category] ?? CATEGORY_META.Other;
  const title = expense.merchant || expense.category;
  const subtitleParts = [
    expense.merchant ? expense.category : null,
    expense.paymentMethod,
    expense.note,
  ].filter(Boolean);
  const subtitle = subtitleParts.join(" · ");

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.iconBadge, { backgroundColor: meta.bg }]}>
        <Text style={styles.emoji}>{meta.emoji}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle.length > 0 && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      <Text style={styles.amount}>{formatINR(expense.amount)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    gap: 12,
  },
  pressed: {
    opacity: 0.72,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 21,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
  },
  amount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    fontVariant: ["tabular-nums"],
  },
});
