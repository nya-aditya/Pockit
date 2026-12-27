import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ExpenseCard } from "../../components/ExpenseCard";
import { SummaryCard } from "../../components/SummaryCard";
import { getExpenses, getSummary } from "../../lib/api";
import { formatINR, formatMonthYear, getGreeting, percentChange } from "../../lib/format";
import { CATEGORY_META, type Expense, type SummaryResponse } from "../../lib/types";

export default function DashboardScreen() {
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [recent, setRecent] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const [summaryRes, recentRes] = await Promise.all([
        getSummary(),
        getExpenses({ limit: 5, page: 1 }),
      ]);
      setSummary(summaryRes);
      setRecent(recentRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#111827" />
      </View>
    );
  }

  const delta = summary ? percentChange(summary.total, summary.previousMonthTotal) : null;
  const monthLabel = summary
    ? formatMonthYear(summary.month, summary.year)
    : "This Month";
  const totalNum = summary ? Number(summary.total) : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} />
      }
    >
      <Text style={styles.greeting}>{getGreeting()}</Text>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load(true)}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.cardRow}>
        <SummaryCard
          label="Today"
          value={formatINR(summary?.todayTotal ?? 0)}
          sublabel="Spent today"
          dark
        />
        <SummaryCard
          label={monthLabel}
          value={formatINR(summary?.total ?? 0)}
          sublabel={
            delta !== null
              ? `${delta > 0 ? "+" : ""}${delta}% vs last month`
              : `${summary?.count ?? 0} ${summary?.count === 1 ? "expense" : "expenses"}`
          }
        />
      </View>

      {summary && summary.categoryBreakdown.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Category Breakdown</Text>
          <View style={styles.panel}>
            {summary.categoryBreakdown.map((item) => {
              const meta = CATEGORY_META[item.category] ?? CATEGORY_META.Other;
              const pct = totalNum > 0 ? Math.min(100, (Number(item.amount) / totalNum) * 100) : 0;
              return (
                <View key={item.category} style={styles.catRow}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catLabel}>
                      {meta.emoji}  {item.category}
                    </Text>
                    <Text style={styles.catAmount}>{formatINR(item.amount)}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${pct}%`, backgroundColor: meta.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
          <Pressable onPress={() => router.push("/(tabs)/history")}>
            <Text style={styles.link}>See all</Text>
          </Pressable>
        </View>

        {recent.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap + Add to record your first expense.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {recent.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                onPress={() => router.push(`/expense/${expense.id}`)}
              />
            ))}
          </View>
        )}
      </View>

      <Pressable
        style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
        onPress={() => router.push("/add-expense")}
      >
        <Text style={styles.primaryBtnText}>+ Add Expense</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  content: {
    padding: 16,
    gap: 20,
    paddingBottom: 36,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6F7FB",
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
  },
  cardRow: {
    flexDirection: "row",
    gap: 12,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },
  link: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563EB",
  },
  panel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 14,
  },
  catRow: {
    gap: 6,
  },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  catAmount: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    fontVariant: ["tabular-nums"],
  },
  barTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  list: {
    gap: 8,
  },
  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FECACA",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  errorText: {
    flex: 1,
    color: "#991B1B",
    fontSize: 14,
  },
  retryText: {
    color: "#DC2626",
    fontWeight: "700",
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: "#111827",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
