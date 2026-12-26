import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CATEGORIES, CATEGORY_META, type Category } from "../lib/types";

interface Props {
  selected: Category | null;
  onSelect: (category: Category) => void;
  includeAll?: boolean;
  onSelectAll?: () => void;
}

export function CategorySelector({ selected, onSelect, includeAll, onSelectAll }: Props) {
  return (
    <View style={styles.grid}>
      {includeAll && (
        <Pressable
          onPress={onSelectAll}
          style={[styles.chip, selected === null && styles.chipAllSelected]}
        >
          <Text style={[styles.label, selected === null && styles.labelSelected]}>All</Text>
        </Pressable>
      )}
      {CATEGORIES.map((category) => {
        const meta = CATEGORY_META[category];
        const active = selected === category;
        return (
          <Pressable
            key={category}
            onPress={() => onSelect(category)}
            style={[
              styles.chip,
              active && { backgroundColor: meta.color, borderColor: meta.color },
            ]}
          >
            <Text style={styles.emoji}>{meta.emoji}</Text>
            <Text style={[styles.label, active && styles.labelSelected]}>{category}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  chipAllSelected: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  emoji: {
    fontSize: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  labelSelected: {
    color: "#FFFFFF",
  },
});
