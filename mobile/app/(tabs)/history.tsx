import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ExpenseCard } from "../../components/ExpenseCard";
import { getExpenses } from "../../lib/api";
import { formatMonthYear, groupExpensesByDate } from "../../lib/format";
import { CATEGORIES, CATEGORY_META, type Category, type Expense } from "../../lib/types";

export default function HistoryScreen() {
  const params = useLocalSearchParams<{ month?: string; year?: string }>();
  const now = new Date();
  const [month, setMonth] = useState(Number(params.month) || now.getMonth() + 1);
  const [year, setYear] = useState(Number(params.year) || now.getFullYear());
  const [category, setCategory] = useState<Category | null>(null);
  const [search, setSearch] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.month) setMonth(Number(params.month));
    if (params.year) setYear(Number(params.year));
  }, [params.month, params.year]);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      setError(null);
      try {
        const res = await getExpenses({
          month,
          year,
          category: category ?? undefined,
          search: search.trim() || undefined,
          limit: 100,
          page: 1,
        });
        setExpenses(res.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't load expenses.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [month, year, category, search]
  );

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load])
  );

  function shiftMonth(delta: number) {
    const next = new Date(year, month - 1 + delta, 1);
    setMonth(next.getMonth() + 1);
    setYear(next.getFullYear());
  }

  const sections = groupExpensesByDate(expenses);

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <View style={styles.monthBar}>
          <Pressable onPress={() => shiftMonth(-1)} style={styles.navBtn}>
            <Text style={styles.navArrow}>‹</Text>
          </Pressable>
          <Text style={styles.monthTitle}>{formatMonthYear(month, year)}</Text>
          <Pressable onPress={() => shiftMonth(1)} style={styles.navBtn}>
            <Text style={styles.navArrow}>›</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search merchant or note…"
          placeholderTextColor="#9CA3AF"
          clearButtonMode="while-editing"
          returnKeyType="search"
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => setCategory(null)}
            style={[styles.chip, category === null && styles.chipAllActive]}
          >
            <Text style={[styles.chipText, category === null && styles.chipTextActive]}>
              All
            </Text>
          </Pressable>
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(active ? null : cat)}
                style={[
                  styles.chip,
                  active && { backgroundColor: meta.color, borderColor: meta.color },
                ]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {meta.emoji} {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} />
          }
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          renderItem={({ item }) => (
            <View style={styles.itemWrap}>
              <ExpenseCard
                expense={item}
                onPress={() => router.push(`/expense/${item.id}`)}
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No expenses found</Text>
              <Text style={styles.emptySubtitle}>
                Try another month, category, or search term.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 10,
  },
  monthBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  navBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  navArrow: {
    fontSize: 26,
    color: "#111827",
    lineHeight: 28,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  searchInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  chipAllActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 0.6,
    marginTop: 14,
    marginBottom: 8,
  },
  itemWrap: {
    marginBottom: 8,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyBox: {
    marginTop: 40,
    alignItems: "center",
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
  error: {
    color: "#DC2626",
    fontSize: 14,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
});
