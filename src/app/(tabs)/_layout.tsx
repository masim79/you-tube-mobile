import { Redirect, Tabs } from "expo-router";
import React from "react";
import { View } from "react-native";

import { useAuth } from "../../store/AuthContext";
import { Icon, type IconName } from "../../ui/Icon";
import { useTheme } from "../../theme/ThemeProvider";

/** Prototype's `.tb`/`.pill` treatment: the active tab's icon sits on a filled accent pill, not
 * just a tinted icon — the label text below just changes color (handled by `tabBarActiveTintColor`/
 * `tabBarInactiveTintColor`, unchanged). Owner request (2026-12-03, "Vidora" redesign). */
function TabIcon({
  name,
  focused,
  color,
}: {
  name: IconName;
  focused: boolean;
  /** Expo Router's `tabBarIcon` passes RN's `ColorValue` — a much wider union (string | number |
   * OpaqueColorValue | null) than this app ever actually produces, since `tabBarActiveTintColor`/
   * `tabBarInactiveTintColor` below are always set to plain hex strings; narrowed at runtime
   * rather than cast, with a real theme color as the fallback for the types this never hits. */
  color: unknown;
}) {
  const theme = useTheme();
  const resolved = typeof color === "string" ? color : theme.colors.textMuted;
  if (!focused) return <Icon name={name} size={20} color={resolved} />;
  return (
    <View
      style={{
        width: 54,
        height: 30,
        borderRadius: theme.radius.pill,
        backgroundColor: theme.colors.accent,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={name} size={20} color={theme.colors.accentContrast} />
    </View>
  );
}

export default function TabsLayout() {
  const { isAuthenticated } = useAuth();
  const theme = useTheme();

  // M0's auth guard: the tab shell is the authenticated area of the app.
  // Anything that lands here unauthenticated (e.g. a deep link, or state
  // lost on an unexpected relaunch) goes to the login screen instead of
  // rendering stub content it has no session for.
  if (!isAuthenticated) {
    return <Redirect href="/setup/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.text,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ focused, color }) => <TabIcon name="home" focused={focused} color={color} />,
        }}
      />
      <Tabs.Screen
        name="shorts"
        options={{
          title: "Shorts",
          tabBarIcon: ({ focused, color }) => <TabIcon name="zap" focused={focused} color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: "",
          // §17.4: "the centre Create button visually distinct" — a
          // raised accent-colored circle rather than a same-as-everyone-
          // else glyph+label, the same idea as YouTube's own center tab
          // (the interaction pattern, not the asset).
          tabBarIcon: () => (
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.colors.accent,
                alignItems: "center",
                justifyContent: "center",
                marginTop: -6,
              }}
            >
              <Icon name="plus" size={24} color={theme.colors.accentContrast} />
            </View>
          ),
          tabBarAccessibilityLabel: "Create",
        }}
      />
      <Tabs.Screen
        name="subscriptions"
        options={{
          title: "Subscriptions",
          tabBarIcon: ({ focused, color }) => <TabIcon name="tv" focused={focused} color={color} />,
        }}
      />
      <Tabs.Screen
        name="you"
        options={{
          title: "You",
          tabBarIcon: ({ focused, color }) => <TabIcon name="user" focused={focused} color={color} />,
        }}
      />
    </Tabs>
  );
}
