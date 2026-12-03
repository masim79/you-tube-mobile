import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

import { useApiClient } from "../../api/useApiClient";
import { unregisterPushNotifications } from "../../notifications/pushRegistration";
import { useSettings } from "../../store/SettingsContext";
import { Avatar } from "../../ui/Avatar";
import { Button } from "../../ui/Button";
import { Icon, type IconName } from "../../ui/Icon";
import { resolveMediaUrl } from "../../ui/format";
import { Screen } from "../../ui/Screen";
import { useTheme, useThemeControls } from "../../theme/ThemeProvider";
import { useAuth } from "../../store/AuthContext";

type RowHref =
  | "/you/history"
  | "/you/watch-later"
  | "/you/liked"
  | "/you/playlists"
  | "/you/videos"
  | "/you/comments"
  | "/you/downloads"
  | "/you/live"
  | "/settings";

interface RowDef {
  key: string;
  label: string;
  icon: IconName;
  href: RowHref;
}

const ROWS: RowDef[] = [
  { key: "history", label: "History", icon: "history", href: "/you/history" },
  { key: "watch-later", label: "Watch Later", icon: "clock", href: "/you/watch-later" },
  { key: "liked", label: "Liked videos", icon: "like", href: "/you/liked" },
  { key: "playlists", label: "Playlists", icon: "list", href: "/you/playlists" },
  // Studio-lite (M2 chunk 3, PLAN.md §17.1) fills in "Your videos" and
  // "Comments" — both wired below. Offline/downloads (M2 chunk 4) fills
  // in "Downloads", pointing at the on-device library screen.
  { key: "your-videos", label: "Your videos", icon: "film", href: "/you/videos" },
  { key: "studio-comments", label: "Comments", icon: "msg", href: "/you/comments" },
  // M4 chunk 3 (PLAN.md §17.1 "Live"): stream key/RTMP URL, start/end,
  // slow mode — not an in-app camera broadcaster, see `you/live.tsx`'s
  // own doc comment for why.
  { key: "go-live", label: "Go live", icon: "live", href: "/you/live" },
  { key: "downloads", label: "Downloads", icon: "download", href: "/you/downloads" },
  { key: "settings", label: "Settings", icon: "settings", href: "/settings" },
];

/**
 * You tab (PLAN.md §17.1): signed-in identity header, then the library's
 * entry points. M0 only needed the identity+logout loop for Gate M-A;
 * M2 chunk 1 fills in the rest of the row list, each pointing at its own
 * route under `src/app/you/*` (file-based, no `(tabs)/_layout.tsx` change
 * needed).
 *
 * Owner request (2026-12-03, "Vidora" redesign): row icons swapped from
 * emoji to `Icon`, and a real Dark mode toggle (`useThemeControls()`) added
 * above the row list, matching the prototype's profile-screen pattern.
 * Deliberately *not* duplicating the prototype's Autoplay/Data Saver/
 * Notifications toggles here too — both of the ones with real backing state
 * (`settings.autoplayNext`, `settings.dataSaver`) already have a working
 * control on the Settings screen one tap away (the row below), and a third
 * copy of the same switch in two places is redundant, not extra fidelity.
 */
export default function YouScreen() {
  const theme = useTheme();
  const { themeName, setThemeName } = useThemeControls();
  const router = useRouter();
  const client = useApiClient();
  const { user, isAuthenticated, logout } = useAuth();
  const settings = useSettings();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    // M3 chunk 1: unregister this device's push token *before* `logout()`
    // clears the access token below — `DELETE /me/devices/{id}` requires
    // auth, and a device left registered after sign-out would keep
    // receiving another account's pushes on a shared/reset device.
    // Best-effort by design (see `unregisterPushNotifications`'s doc
    // comment) — never blocks the actual logout.
    await unregisterPushNotifications(client);
    await logout();
    setLoggingOut(false);
    router.replace("/setup/login");
  }

  if (!isAuthenticated || !user) {
    return (
      <Screen centered>
        <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.lg, fontWeight: "700", textAlign: "center" }}>
          Sign in to see your library
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.fontSize.sm,
            textAlign: "center",
            marginTop: theme.spacing[2],
            marginBottom: theme.spacing[4],
          }}
        >
          History, playlists, and saved videos live here once you're signed in.
        </Text>
        <Button label="Sign in" onPress={() => router.push("/setup/login")} testID="you-sign-in" />
      </Screen>
    );
  }

  const avatarUrl = resolveMediaUrl(client.baseUrl, user.avatar_path);
  // The backend's `GET /channels/{handle}` also accepts a raw channel id (a documented
  // "handle-or-id" resolution), so this needs no separate "look up my own handle" call.
  const ownChannelId = user.channel_id;

  return (
    <Screen>
      <View style={[styles.identity, { marginBottom: theme.spacing[4] }]}>
        <Avatar uri={avatarUrl} name={user.display_name ?? "You"} size={56} />
        <View style={{ marginLeft: theme.spacing[3], flex: 1 }}>
          <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.lg, fontWeight: "700" }} numberOfLines={1}>
            {user.display_name ?? "You"}
          </Text>
          {user.email ? (
            <Text style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.sm }} numberOfLines={1}>
              {user.email}
            </Text>
          ) : null}
          {ownChannelId ? (
            <Pressable onPress={() => router.push(`/channel/${ownChannelId}`)} hitSlop={6} style={{ marginTop: theme.spacing[1] }}>
              <Text style={{ color: theme.colors.accentCyan, fontSize: theme.fontSize.sm, fontWeight: "700" }}>
                View channel
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <Pressable
        onPress={() => setThemeName(themeName === "dark" ? "light" : "dark")}
        accessibilityRole="switch"
        accessibilityState={{ checked: themeName === "dark" }}
        accessibilityLabel="Dark mode"
        testID="you-dark-mode-switch"
        style={({ pressed }) => [styles.row, { paddingVertical: theme.spacing[3], opacity: pressed ? 0.7 : 1 }]}
      >
        <Icon name={themeName === "dark" ? "moon" : "sun"} size={20} color={theme.colors.textSecondary} />
        <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.md, flex: 1, marginLeft: theme.spacing[2] }}>
          Dark mode
        </Text>
        <Switch
          value={themeName === "dark"}
          onValueChange={(value) => setThemeName(value ? "dark" : "light")}
          trackColor={{ false: theme.colors.surfaceRaised, true: theme.colors.accent }}
          thumbColor={theme.colors.text}
        />
      </Pressable>

      <View style={[styles.divider, { backgroundColor: theme.colors.border, marginVertical: theme.spacing[2] }]} />

      <View style={{ gap: theme.spacing[1] }}>
        {ROWS.map((row) => (
          <Pressable
            key={row.key}
            onPress={() => router.push(row.href)}
            accessibilityRole="button"
            accessibilityLabel={row.label}
            testID={`you-row-${row.key}`}
            style={({ pressed }) => [styles.row, { paddingVertical: theme.spacing[3], opacity: pressed ? 0.7 : 1 }]}
          >
            <Icon name={row.icon} size={20} color={theme.colors.textSecondary} />
            <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.md, flex: 1, marginLeft: theme.spacing[2] }}>
              {row.label}
            </Text>
            <Icon name="chev" size={16} color={theme.colors.textMuted} />
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: theme.spacing[6], alignItems: "center" }}>
        <Button
          testID="logout-button"
          label={loggingOut ? "Logging out…" : "Log out"}
          variant="secondary"
          onPress={() => void handleLogout()}
          loading={loggingOut}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: "row",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
});
