import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { getNotifications, markAllNotificationsRead, markNotificationRead, type Notification } from "../api/notifications";
import { useCursorPage, type Page } from "../api/pagination";
import { useApiClient } from "../api/useApiClient";
import { useTheme } from "../theme/ThemeProvider";
import { BottomSheet } from "../ui/BottomSheet";
import { Button } from "../ui/Button";
import { formatRelativeTime } from "../ui/format";
import { Icon, type IconName } from "../ui/Icon";
import { getNotificationRoute } from "./deepLink";

/** One icon + a short line of copy per `Notification.type` — owner request (2026-12-03, "Vidora"
 * redesign) swapped this from a plain emoji glyph (the only icon-less spot left in the app) to the
 * shared `Icon` component. */
const TYPE_META: Record<string, { icon: IconName; label: string }> = {
  video_published: { icon: "video", label: "uploaded a new video" },
  community_post: { icon: "news", label: "posted an update" },
  reply: { icon: "msg", label: "replied to you" },
  mention: { icon: "mention", label: "mentioned you" },
  // Added M4, §24 2026-11-24 (go-live notification contract gap, closed).
  live_started: { icon: "live", label: "is live now" },
};

function describe(notification: Notification): { icon: IconName; label: string } {
  return TYPE_META[notification.type ?? ""] ?? { icon: "bell", label: "sent a notification" };
}

export interface NotificationsSheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * In-app notification inbox (M3 chunk 1, PLAN.md §17.1's "in-app inbox"
 * row) — reachable from the bell icon on `(tabs)/home.tsx`'s header.
 * Keyset-paginated via `GET /me/notifications`, same `useCursorPage`
 * pattern every other list screen in this app already uses (M1/M2).
 *
 * Owner request (2026-12-03, "Vidora" redesign): converted from a pushed
 * `/notifications` screen into a bottom sheet (mirrors `CommentsSheet`'s
 * shape) — the bell now opens this in place rather than navigating away.
 * Nothing routed to `/notifications` itself (confirmed by grepping the
 * repo before deleting that screen: `getNotificationRoute` only ever
 * targets a notification's *content*, e.g. `/watch/{id}`, never the inbox
 * screen, so no push deep-link depended on that route existing), so this
 * is a straight conversion, not a feature change for anything but the
 * bell's own tap target.
 *
 * Tap-to-navigate reuses `getNotificationRoute` — the exact mapping the
 * push-tap listener in `PushNotificationsBootstrap` also uses, so there is
 * one definition of "what does this notification open", not two. Tapping
 * a row closes the sheet before navigating (same as a normal screen push
 * replacing what was on screen) rather than leaving it open behind the
 * new route.
 */
export function NotificationsSheet({ visible, onClose }: NotificationsSheetProps) {
  const theme = useTheme();
  const router = useRouter();
  const client = useApiClient();

  const fetchPage = useCallback(
    (cursor: string | null): Promise<Page<Notification>> => getNotifications(client, { cursor, limit: 24 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [client.request]
  );

  const { items, isLoading, isLoadingMore, error, reload, loadMore } = useCursorPage<Notification>(fetchPage);

  useEffect(() => {
    if (visible) void reload();
    // Re-fetch every time the sheet opens, same as `CommentsSheet` reusing
    // `visible` as its own reset/refresh signal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Local-only optimistic read state keyed by id — see `notifications.tsx`'s
  // former doc comment (same reasoning, carried over verbatim): `useCursorPage`
  // only exposes `removeItem`/`reload`/`loadMore`, no per-item patch.
  const [readIds, setReadIdsState] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (visible) setReadIdsState(new Set());
  }, [visible]);

  async function handlePress(notification: Notification) {
    if (notification.id && !readIds.has(notification.id) && !notification.is_read) {
      setReadIdsState((previous) => new Set(previous).add(notification.id!));
      try {
        await markNotificationRead(client, notification.id);
      } catch {
        // Best-effort — leaves it optimistically marked read locally even
        // if the server call failed; the next open's `reload()` is the
        // source of truth and will correct it either way.
      }
    }
    const route = getNotificationRoute(notification);
    onClose();
    if (route) router.push(route);
  }

  async function handleMarkAllRead() {
    setReadIdsState((previous) => {
      const next = new Set(previous);
      for (const item of items) {
        if (item.id) next.add(item.id);
      }
      return next;
    });
    try {
      await markAllNotificationsRead(client);
    } catch {
      // Best-effort, same reasoning as a single mark-as-read above.
    }
  }

  const hasUnread = items.some((item) => item.id && !readIds.has(item.id) && !item.is_read);

  return (
    <BottomSheet visible={visible} onClose={onClose} testID="notifications-sheet">
      <View style={[styles.header, { paddingHorizontal: theme.spacing[4], marginBottom: theme.spacing[2] }]}>
        <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.md, fontWeight: "700", flex: 1 }}>
          Notifications
        </Text>
        {hasUnread ? (
          <Pressable
            onPress={() => void handleMarkAllRead()}
            accessibilityRole="button"
            accessibilityLabel="Mark all as read"
            testID="notifications-mark-all-read"
            hitSlop={8}
          >
            <Text style={{ color: theme.colors.accent, fontSize: theme.fontSize.xs, fontWeight: "600" }}>
              Mark all read
            </Text>
          </Pressable>
        ) : null}
      </View>

      {isLoading && items.length === 0 ? (
        <View style={[styles.center, { paddingVertical: theme.spacing[6] }]}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      ) : !isLoading && items.length === 0 ? (
        <View style={[styles.center, { paddingHorizontal: theme.spacing[4], paddingVertical: theme.spacing[6] }]}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.sm, textAlign: "center" }}>
            {error ? error.message : "Nothing here yet — uploads, replies and mentions will show up here."}
          </Text>
          {error ? (
            <View style={{ marginTop: theme.spacing[4] }}>
              <Button label="Retry" onPress={reload} variant="secondary" />
            </View>
          ) : null}
        </View>
      ) : (
        <FlatList
          testID="notifications-list"
          data={items}
          keyExtractor={(item, index) => item.id ?? String(index)}
          renderItem={({ item }) => {
            const meta = describe(item);
            const isRead = item.is_read || (item.id ? readIds.has(item.id) : false);
            return (
              <Pressable
                onPress={() => void handlePress(item)}
                testID={`notification-row-${item.id}`}
                style={({ pressed }) => [
                  styles.row,
                  {
                    paddingHorizontal: theme.spacing[4],
                    paddingVertical: theme.spacing[3],
                    backgroundColor: pressed ? theme.colors.surfaceHover : "transparent",
                  },
                ]}
              >
                {!isRead ? (
                  <View style={[styles.unreadDot, { backgroundColor: theme.colors.accent }]} />
                ) : (
                  <View style={styles.unreadDot} />
                )}
                <Icon name={meta.icon} size={22} color={theme.colors.textSecondary} />
                <View style={{ flex: 1, marginLeft: theme.spacing[3] }}>
                  <Text
                    style={{
                      color: theme.colors.text,
                      fontSize: theme.fontSize.md,
                      fontWeight: isRead ? "400" : "600",
                    }}
                  >
                    {meta.label}
                  </Text>
                  <Text style={{ color: theme.colors.textSecondary, fontSize: theme.fontSize.xs, marginTop: 2 }}>
                    {item.created_at ? formatRelativeTime(new Date(item.created_at)) : ""}
                  </Text>
                </View>
              </Pressable>
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: theme.spacing[1] }} />}
          contentContainerStyle={{ paddingBottom: theme.spacing[6] }}
          onEndReachedThreshold={0.5}
          onEndReached={loadMore}
          ListFooterComponent={
            isLoadingMore ? (
              <View style={{ marginTop: theme.spacing[4], alignItems: "center" }}>
                <ActivityIndicator color={theme.colors.accent} />
              </View>
            ) : undefined
          }
        />
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
});
