import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemeControls, useTheme } from "../theme/ThemeProvider";
import { Icon, type IconName } from "./Icon";

const ANIM_MS = 220;
/** Fraction of screen width the panel occupies — matches the prototype's drawer proportions. */
const PANEL_WIDTH_FRACTION = 0.8;

type DrawerHref =
  | "/(tabs)/home"
  | "/(tabs)/shorts"
  | "/(tabs)/subscriptions"
  | "/you/history"
  | "/you/watch-later"
  | "/you/liked"
  | "/you/playlists"
  | "/you/videos"
  | "/you/downloads"
  | "/settings";

interface RowDef {
  key: string;
  label: string;
  icon: IconName;
  href: DrawerHref;
}

const TOP_ROWS: RowDef[] = [
  { key: "home", label: "Home", icon: "home", href: "/(tabs)/home" },
  { key: "shorts", label: "Shorts", icon: "zap", href: "/(tabs)/shorts" },
  { key: "subscriptions", label: "Subscriptions", icon: "tv", href: "/(tabs)/subscriptions" },
];

// Mirrors `(tabs)/you.tsx`'s own library rows (History/Watch Later/Liked/
// Playlists/Your videos/Downloads) minus the two that are creator tools
// rather than library entries (Comments, Go live) — this is a navigation
// shortcut to routes that already exist, not a second copy of that
// screen's logic.
const LIBRARY_ROWS: RowDef[] = [
  { key: "history", label: "History", icon: "history", href: "/you/history" },
  { key: "watch-later", label: "Watch Later", icon: "clock", href: "/you/watch-later" },
  { key: "liked", label: "Liked videos", icon: "like", href: "/you/liked" },
  { key: "playlists", label: "Playlists", icon: "list", href: "/you/playlists" },
  { key: "your-videos", label: "Your videos", icon: "film", href: "/you/videos" },
  { key: "downloads", label: "Downloads", icon: "download", href: "/you/downloads" },
];

export interface DrawerProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Left slide-in navigation drawer (PLAN.md §17.1/plan Phase 6), opened from
 * `AppBar`'s hamburger — only Home renders that button (see `AppBar.tsx`'s
 * own doc comment: the other tab roots use the page-title shape instead),
 * so this is local state on `(tabs)/home.tsx` rather than a global
 * provider like `MiniPlayerProvider` — nothing else in the app needs to
 * open it.
 *
 * Built on `Modal` + a hand-animated `Animated.Value` translateX, the same
 * "no new gesture/sheet package" choice `BottomSheet`'s own doc comment
 * already made for the same reason (time better spent elsewhere than a
 * drag-to-dismiss implementation this app doesn't otherwise need).
 *
 * **Deliberately no inline subscribed-channel list** — the prototype's own
 * drawer has one, but there is no "list my subscribed channels" endpoint
 * (same gap `(tabs)/subscriptions.tsx`'s own doc comment documents, which
 * works around it by deriving a rail from that screen's own feed data).
 * Duplicating that same derive-from-a-feed-fetch workaround here, just to
 * show channel avatars in a drawer, was judged a worse trade than linking
 * straight to the Subscriptions tab, which already shows that exact rail.
 */
export function Drawer({ visible, onClose }: DrawerProps) {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { themeName, setThemeName } = useThemeControls();

  const panelWidth = Math.round(width * PANEL_WIDTH_FRACTION);
  const translateX = useRef(new Animated.Value(-panelWidth)).current;
  const [mounted, setMounted] = React.useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(translateX, { toValue: 0, duration: ANIM_MS, useNativeDriver: true }).start();
    } else if (mounted) {
      Animated.timing(translateX, { toValue: -panelWidth, duration: ANIM_MS, useNativeDriver: true }).start(() => {
        setMounted(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function go(href: DrawerHref): void {
    onClose();
    router.push(href);
  }

  if (!mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.fill}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close menu"
        >
          {/* Same universal, non-tokenized scrim `BottomSheet` uses — see that file's own comment. */}
          <View style={[StyleSheet.absoluteFill, styles.scrim]} />
        </Pressable>

        <Animated.View
          style={[
            styles.panel,
            {
              width: panelWidth,
              paddingTop: insets.top + theme.spacing[4],
              paddingBottom: insets.bottom + theme.spacing[4],
              backgroundColor: theme.colors.surface,
              transform: [{ translateX }],
            },
          ]}
          testID="drawer-panel"
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: theme.spacing[4] }}>
            {TOP_ROWS.map((row) => (
              <DrawerRow key={row.key} row={row} onPress={() => go(row.href)} />
            ))}

            <View style={[styles.divider, { backgroundColor: theme.colors.border, marginVertical: theme.spacing[3] }]} />

            <Text
              style={{
                color: theme.colors.textMuted,
                fontSize: theme.fontSize.xs,
                fontWeight: "700",
                marginBottom: theme.spacing[1],
              }}
            >
              LIBRARY
            </Text>
            {LIBRARY_ROWS.map((row) => (
              <DrawerRow key={row.key} row={row} onPress={() => go(row.href)} />
            ))}

            <View style={[styles.divider, { backgroundColor: theme.colors.border, marginVertical: theme.spacing[3] }]} />

            <DrawerRow
              row={{ key: "settings", label: "Settings", icon: "settings", href: "/settings" }}
              onPress={() => go("/settings")}
            />

            <Pressable
              onPress={() => setThemeName(themeName === "dark" ? "light" : "dark")}
              accessibilityRole="switch"
              accessibilityState={{ checked: themeName === "dark" }}
              accessibilityLabel="Dark mode"
              testID="drawer-dark-mode-switch"
              style={({ pressed }) => [styles.row, { paddingVertical: theme.spacing[3], opacity: pressed ? 0.7 : 1 }]}
            >
              <Icon name={themeName === "dark" ? "moon" : "sun"} size={20} color={theme.colors.textSecondary} />
              <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.md, flex: 1, marginLeft: theme.spacing[3] }}>
                Dark mode
              </Text>
              <Switch
                value={themeName === "dark"}
                onValueChange={(value) => setThemeName(value ? "dark" : "light")}
                trackColor={{ false: theme.colors.surfaceRaised, true: theme.colors.accent }}
                thumbColor={theme.colors.text}
              />
            </Pressable>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

function DrawerRow({ row, onPress }: { row: RowDef; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={row.label}
      testID={`drawer-row-${row.key}`}
      style={({ pressed }) => [styles.row, { paddingVertical: theme.spacing[3], opacity: pressed ? 0.7 : 1 }]}
    >
      <Icon name={row.icon} size={20} color={theme.colors.textSecondary} />
      <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.md, marginLeft: theme.spacing[3] }}>
        {row.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  scrim: {
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  panel: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
