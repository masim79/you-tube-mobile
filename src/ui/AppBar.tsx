import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";

export interface AppBarProps {
  /**
   * Prototype's two distinct top-bar shapes (`mainBar()` vs. a plain `pgtitle`): Home is the one
   * screen with the hamburger+logo treatment; every other tab root (Subscriptions, You) shows its
   * own page title instead. Omit `title` for the Home shape, pass one for the page-title shape.
   */
  title?: string;
  /** Omit to hide the hamburger entirely — only the Home-shaped bar ever has one (the drawer
   * lists Home/Shorts/Subscriptions itself, so it doesn't need repeating on every tab root). */
  onMenuPress?: () => void;
  onSearchPress?: () => void;
  onBellPress?: () => void;
  unreadCount?: number;
  searchTestID?: string;
  bellTestID?: string;
}

/**
 * The top bar every tab-root screen hand-rolled its own version of before (owner request,
 * 2026-12-03, "Vidora" redesign — `mainBar()` in the prototype): hamburger, logo, search, bell
 * with an unread-count badge. `onMenuPress` opens the left drawer once Phase 6 builds it; Home
 * (Phase 1) passes a placeholder until then rather than rendering a dead button — see that
 * screen's own comment.
 */
export function AppBar({ title, onMenuPress, onSearchPress, onBellPress, unreadCount = 0, searchTestID, bellTestID }: AppBarProps) {
  const theme = useTheme();

  return (
    <View style={[styles.row, { marginBottom: theme.spacing[3] }]}>
      {onMenuPress ? (
        <Pressable onPress={onMenuPress} accessibilityRole="button" accessibilityLabel="Menu" hitSlop={8} style={styles.iconButton}>
          <Icon name="menu" size={22} color={theme.colors.text} />
        </Pressable>
      ) : null}

      {title ? (
        <Text
          numberOfLines={1}
          style={{ color: theme.colors.text, fontSize: theme.fontSize.lg, fontWeight: "800", flex: 1 }}
        >
          {title}
        </Text>
      ) : (
        <View style={styles.logo}>
          <View style={[styles.logoMark, { backgroundColor: theme.colors.accent, borderRadius: theme.radius.sm }]}>
            <Icon name="play" size={14} color={theme.colors.accentContrast} />
          </View>
          <Text
            numberOfLines={1}
            style={{ color: theme.colors.text, fontSize: theme.fontSize.lg, fontWeight: "800", marginLeft: theme.spacing[2] }}
          >
            HomeTube
          </Text>
        </View>
      )}

      {onSearchPress ? (
        <Pressable
          onPress={onSearchPress}
          accessibilityRole="button"
          accessibilityLabel="Search"
          hitSlop={8}
          testID={searchTestID}
          style={styles.iconButton}
        >
          <Icon name="search" size={22} color={theme.colors.text} />
        </Pressable>
      ) : null}

      {onBellPress ? (
        <Pressable
          onPress={onBellPress}
          accessibilityRole="button"
          accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
          hitSlop={8}
          testID={bellTestID}
          style={[styles.iconButton, styles.bellWrap]}
        >
          <Icon name="bell" size={22} color={theme.colors.text} />
          {unreadCount > 0 ? (
            <View style={[styles.badge, { backgroundColor: theme.colors.accent }]}>
              <Text style={{ color: theme.colors.accentContrast, fontSize: 10, fontWeight: "700" }}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },
  logoMark: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  bellWrap: {
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
});
