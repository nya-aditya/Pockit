import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#F6F7FB" },
          headerShadowVisible: false,
          headerTintColor: "#111827",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#F6F7FB" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-expense"
          options={{
            title: "Add Expense",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="expense/[id]"
          options={{
            title: "Expense Details",
          }}
        />
      </Stack>
    </>
  );
}
