import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
}

export function AmountInput({ value, onChangeText, autoFocus }: Props) {
  function handleChange(text: string) {
    // Allow digits and a single decimal point with up to 2 decimal places
    const cleaned = text.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    onChangeText(cleaned);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.currency}>₹</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={handleChange}
        placeholder="0"
        placeholderTextColor="#9CA3AF"
        keyboardType="decimal-pad"
        autoFocus={autoFocus}
        returnKeyType="done"
        accessibilityLabel="Amount in rupees"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  currency: {
    fontSize: 38,
    fontWeight: "600",
    color: "#6B7280",
    marginRight: 8,
  },
  input: {
    fontSize: 48,
    fontWeight: "700",
    color: "#111827",
    minWidth: 100,
    textAlign: "left",
    padding: 0,
  },
});
