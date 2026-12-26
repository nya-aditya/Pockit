import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  label: string;
  value: string;
  sublabel?: string;
  dark?: boolean;
}

export function SummaryCard({ label, value, sublabel, dark }: Props) {
  return (
    <View style={[styles.card, dark && styles.cardDark]}>
      <Text style={[styles.label, dark && styles.labelDark]}>{label}</Text>
      <Text style={[styles.value, dark && styles.valueDark]}>{value}</Text>
      {sublabel ? (
        <Text style={[styles.sublabel, dark && styles.sublabelDark]}>{sublabel}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  cardDark: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  labelDark: {
    color: "#9CA3AF",
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    fontVariant: ["tabular-nums"],
  },
  valueDark: {
    color: "#FFFFFF",
  },
  sublabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  sublabelDark: {
    color: "#D1D5DB",
  },
});
