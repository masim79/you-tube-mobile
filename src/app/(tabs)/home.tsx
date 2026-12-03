import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useApiClient } from "../../api/useApiClient";
import { getHomeFeed, type HomeFeedParams } from "../../api/feed";
import { useCursorPage, type Page } from "../../api/pagination";
import { getShortsFeed } from "../../api/shorts";
import type { Video } from "../../api/videos";
import { NotificationsSheet } from "../../notifications/NotificationsSheet";
import { useUnreadNotificationsCount } from "../../notifications/useUnreadNotificationsCount";
import { useAuth } from "../../store/AuthContext";
import { AppBar } from "../../ui/AppBar";
import { Chip } from "../../ui/Chip";
import { Drawer } from "../../ui/Drawer";
import { HeroBanner } from "../../ui/HeroBanner";
import { Icon } from "../../ui/Icon";
import { Screen } from "../../ui/Screen";
import { ShortsRail } from "../../ui/ShortsRail";
import { useTheme } from "../../theme/ThemeProvider";
import { VideoList } from "../../ui/VideoList";

type Sort = NonNullable<HomeFeedParams["sort"]>;

const SORTS: { value: Sort; label: string }[] = [
  { value: "new", label: "New" },
  { value: "views", label: "Most viewed" },
  // Honest substitute, same reasoning as the web's home page (PLAN.md
  // §17.1/§17.4): no category filter exists on `/feed/home`, so the chip
  // row drives sort axes the API actually supports. `foryou` falls back
  // to `new` server-side for an anonymous caller or a fresh account.
  { value: "foryou", label: "For you" },
];

/** Home feed (PLAN.md §17.1 M1 row): infinite feed, pull to refresh, sort chip bar, skeleton loaders. */
export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const client = useApiClient();
  const { isAuthenticated } = useAuth();
  const [sort, setSort] = useState<Sort>("new");
  const [shorts, setShorts] = useState<Video[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // M3 chunk 1: unread-notifications badge on the bell icon below. Refreshed
  // on every return to this tab (switching tabs away and back) and, since
  // the inbox is now a sheet over this same screen rather than a pushed
  // route (owner request 2026-12-03, "Vidora" redesign), also right after
  // it closes — a tab-focus cycle never happens for an in-place overlay.
  const { count: unreadCount, refresh: refreshUnreadCount } = useUnreadNotificationsCount(client);
  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) void refreshUnreadCount();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated, refreshUnreadCount])
  );

  function closeNotifications(): void {
    setNotificationsOpen(false);
    void refreshUnreadCount();
  }

  // A small, fixed, one-shot slice for the "Shorts" preview shelf below — not paginated, same
  // idea as the web home page's own Shorts shelf (owner request 2026-12-03). A failure here just
  // leaves the shelf empty (`ShortsRail` renders nothing for zero items) rather than blocking the
  // rest of the page.
  useEffect(() => {
    let cancelled = false;
    getShortsFeed(client, { limit: 10 })
      .then((page) => {
        if (!cancelled) setShorts(page.items ?? []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client.request]);

  const fetchPage = useCallback(
    (cursor: string | null): Promise<Page<Video>> => getHomeFeed(client, { sort, cursor, limit: 24 }),
    // `client.request` (not `client` itself) is the stable part of the
    // client object — `useApiClient()` returns a new object literal every
    // render, which would otherwise defeat this memoization and retrigger
    // the reload-on-sort-change effect below on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [client.request, sort]
  );

  const { items, isLoading, isLoadingMore, error, reload, loadMore } = useCursorPage<Video>(fetchPage);

  useEffect(() => {
    void reload();
    // Re-run only when the fetch target actually changes (sort), not on
    // every render — `reload`'s identity already tracks `fetchPage`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort]);

  function openVideo(video: Video): void {
    if (video.id) router.push(`/watch/${video.id}`);
  }

  function requireAuth(): void {
    router.push("/setup/login");
  }

  const featured = items[0];

  return (
    <Screen>
      <AppBar
        onMenuPress={() => setDrawerOpen(true)}
        onSearchPress={() => router.push("/search")}
        onBellPress={isAuthenticated ? () => setNotificationsOpen(true) : undefined}
        unreadCount={unreadCount}
        bellTestID="home-notifications-bell"
      />

      <VideoList
        testID="home-feed"
        items={items}
        baseUrl={client.baseUrl}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        error={error}
        onLoadMore={loadMore}
        onRefresh={reload}
        onPressVideo={openVideo}
        onPressChannel={(handle) => router.push(`/channel/${handle}`)}
        emptyLabel="No videos yet."
        header={
          <View>
            {featured ? (
              <HeroBanner video={featured} onPress={openVideo} isAuthenticated={isAuthenticated} onRequireAuth={requireAuth} />
            ) : null}

            {shorts.length > 0 ? (
              <View style={{ marginBottom: theme.spacing[4] }}>
                <View style={[styles.sectionHeader, { marginBottom: theme.spacing[2] }]}>
                  <Icon name="zap" size={18} color={theme.colors.accent} />
                  <Text
                    style={{ color: theme.colors.text, fontSize: theme.fontSize.md, fontWeight: "800", marginLeft: theme.spacing[1], flex: 1 }}
                  >
                    Shorts
                  </Text>
                  <Text
                    onPress={() => router.push("/shorts")}
                    style={{ color: theme.colors.accentCyan, fontSize: theme.fontSize.sm, fontWeight: "700" }}
                  >
                    See all
                  </Text>
                </View>
                <ShortsRail items={shorts} baseUrl={client.baseUrl} onPress={openVideo} />
              </View>
            ) : null}

            <View style={[styles.chipRow, { marginBottom: theme.spacing[4] }]}>
              {SORTS.map((option) => (
                <View key={option.value} style={{ marginRight: theme.spacing[2] }}>
                  <Chip label={option.label} active={sort === option.value} onPress={() => setSort(option.value)} />
                </View>
              ))}
            </View>
          </View>
        }
      />

      <Drawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <NotificationsSheet visible={notificationsOpen} onClose={closeNotifications} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
