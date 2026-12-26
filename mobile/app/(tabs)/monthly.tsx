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
import { getMonthlyTotals } from "../../lib/api";
import { formatINR, formatMonthYear } from "../../lib/format";
import type { MonthlyTotalItem } from "../../lib/types";

export default function MonthlyScreen() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [months, setMonths] = useState<MonthlyTotalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      setError(null);
      try {
        const res = await getMonthlyTotals(year);
        setMonths(res.months);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't load monthly totals.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [year]
  );

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load])
  );

  const yearlyTotal = months.reduce((sum, m) => sum + Number(m.total), 0);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} />
      }
    >
      <View style={styles.yearBar}>
        <Pressable onPress={() => setYear((y) => y - 1)} style={styles.navBtn}>
          <Text style={styles.navArrow}>‹</Text>
        </Pressable>
        <View style={styles.yearCenter}>
          <Text style={styles.yearText}>{year}</Text>
          <Text style={styles.yearTotal}>{formatINR(yearlyTotal)} total</Text>
        </View>
        <Pressable onPress={() => setYear((y) => y + 1)} style={styles.navBtn}>
          <Text style={styles.navArrow}>›</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      ) : (
        <View style={styles.list}>
          {months.map((item) => (
            <Pressable
              key={`${item.year}-${item.month}`}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.72 }]}
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/history",
                  params: { month: String(item.month), year: String(item.year) },
                })
              }
            >
              <View>
                <Text style={styles.monthLabel}>
                  {formatMonthYear(item.month, item.year)}
                </Text>
                <Text style={styles.count}>
                  {item.count} {item.count === 1 ? "expense" : "expenses"}
                </Text>
              </View>
              <Text
                style={[styles.amount, item.count === 0 && styles.amountEmpty]}
              >
                {formatINR(item.total)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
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
    gap: 14,
    paddingBottom: 32,
  },
  yearBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#111827",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  navBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  navArrow: {
    fontSize: 28,
    color: "#FFFFFF",
    lineHeight: 30,
  },
  yearCenter: {
    alignItems: "center",
    gap: 2,
  },
  yearText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  yearTotal: {
    fontSize: 13,
    color: "#D1D5DB",
    fontVariant: ["tabular-nums"],
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  count: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  amount: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    fontVariant: ["tabular-nums"],
  },
  amountEmpty: {
    color: "#9CA3AF",
  },
  center: {
    paddingTop: 40,
    alignItems: "center",
  },
  error: {
    color: "#DC2626",
    fontSize: 14,
  },
});
