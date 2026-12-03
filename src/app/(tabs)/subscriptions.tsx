import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { useApiClient } from "../../api/useApiClient";
import { getSubscriptionsFeed } from "../../api/feed";
import { useCursorPage, type Page } from "../../api/pagination";
import type { Video } from "../../api/videos";
import { useAuth } from "../../store/AuthContext";
import { AppBar } from "../../ui/AppBar";
import { Avatar } from "../../ui/Avatar";
import { Button } from "../../ui/Button";
import { resolveMediaUrl } from "../../ui/format";
import { Screen } from "../../ui/Screen";
import { useTheme } from "../../theme/ThemeProvider";
import { VideoList } from "../../ui/VideoList";

/**
 * Subscriptions tab (PLAN.md §17.1/§17.2) — replaces the former stub with the real feed, wired to
 * the already-existing `GET /feed/subscriptions`. Owner request (2026-12-03, "Vidora" redesign).
 *
 * The prototype's own Subscriptions screen also has All/Today/Live/Videos filter chips above the
 * feed — deliberately not built here: `getSubscriptionsFeed` takes only `cursor`/`limit`, no sort
 * or filter parameter, so there is nothing real for those chips to drive. A filter that silently
 * only narrows the videos already loaded on screen (rather than actually fetching more matching
 * ones) would be misleading, not a feature — left for a real follow-up if the API ever grows one.
 *
 * The channel-avatar rail above the feed (prototype's `.avs` row) is derived from the feed's own
 * results (the unique channels its items belong to) rather than a dedicated endpoint — there is no
 * `GET /me/subscriptions`-style "list my subscribed channels" endpoint in this app's current API
 * surface (confirmed against `schema.generated.ts`) for a rail to call directly. A subscribed
 * channel with no recent video simply won't appear here, a disclosed scoping limit, not a bug.
 */
export default function SubscriptionsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const client = useApiClient();
  const { isAuthenticated } = useAuth();

  const fetchPage = useCallback(
    (cursor: string | null): Promise<Page<Video>> => getSubscriptionsFeed(client, { cursor, limit: 24 }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [client.request]
  );

  const { items, isLoading, isLoadingMore, error, reload, loadMore } = useCursorPage<Video>(fetchPage);

  useEffect(() => {
    if (isAuthenticated) void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const channels = useMemo(() => {
    const seen = new Set<string>();
    const result: { id: string; name: string; avatarPath: string | null | undefined }[] = [];
    for (const video of items) {
      const id = video.channel_id;
      if (!id || seen.has(id)) continue;
      seen.add(id);
      result.push({ id, name: video.channel_name ?? "Channel", avatarPath: video.channel_avatar_path });
    }
    return result;
  }, [items]);

  function openVideo(video: Video): void {
    if (video.id) router.push(`/watch/${video.id}`);
  }

  if (!isAuthenticated) {
    return (
      <Screen centered>
        <Text style={{ color: theme.colors.text, fontSize: theme.fontSize.lg, fontWeight: "700", textAlign: "center" }}>
          Sign in to see your subscriptions
        </Text>
        <View style={{ marginTop: theme.spacing[4] }}>
          <Button label="Sign in" onPress={() => router.push("/setup/login")} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <AppBar title="Subscriptions" onSearchPress={() => router.push("/search")} />

      <VideoList
        testID="subscriptions-feed"
        items={items}
        baseUrl={client.baseUrl}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        error={error}
        onLoadMore={loadMore}
        onRefresh={reload}
        onPressVideo={openVideo}
        onPressChannel={(handle) => router.push(`/channel/${handle}`)}
        emptyLabel="No videos yet from channels you follow."
        header={
          channels.length > 0 ? (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={channels}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ gap: theme.spacing[4], paddingBottom: theme.spacing[4] }}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => router.push(`/channel/${item.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  style={styles.channelItem}
                >
                  <Avatar uri={resolveMediaUrl(client.baseUrl, item.avatarPath)} name={item.name} size={56} />
                  <Text numberOfLines={1} style={[styles.channelName, { color: theme.colors.textSecondary, marginTop: theme.spacing[1] }]}>
                    {item.name}
                  </Text>
                </Pressable>
              )}
            />
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  channelItem: {
    width: 64,
    alignItems: "center",
  },
  channelName: {
    fontSize: 11.5,
    fontWeight: "600",
  },
});
