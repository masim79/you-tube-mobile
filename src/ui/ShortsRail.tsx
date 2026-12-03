import React from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";

import type { Video } from "../api/videos";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";
import { resolveMediaUrl } from "./format";

export interface ShortsRailProps {
  items: Video[];
  baseUrl: string | null;
  onPress: (video: Video) => void;
  testID?: string;
}

const CARD_WIDTH = 120;

/**
 * Horizontal "Shorts" preview shelf (prototype's `.hrow`/`.sh0` cards, owner request 2026-12-03) —
 * a small, fixed, non-paginated slice (`Home` fetches `getShortsFeed(client, { limit: 10 })` once,
 * same idea as the web home page's own Shorts shelf). Takes already-fetched `items` rather than
 * fetching its own data, same division of responsibility `VideoList` already uses, so this is
 * reusable wherever else a Shorts shelf is needed (the Channel Home tab, Phase 4).
 */
export function ShortsRail({ items, baseUrl, onPress, testID }: ShortsRailProps) {
  const theme = useTheme();
  if (items.length === 0) return null;

  return (
    <FlatList
      testID={testID}
      horizontal
      showsHorizontalScrollIndicator={false}
      data={items}
      keyExtractor={(item, index) => item.id ?? String(index)}
      contentContainerStyle={{ gap: theme.spacing[3] }}
      renderItem={({ item }) => <ShortCard video={item} baseUrl={baseUrl} onPress={onPress} />}
    />
  );
}

function ShortCard({ video, baseUrl, onPress }: { video: Video; baseUrl: string | null; onPress: (video: Video) => void }) {
  const theme = useTheme();
  const thumbnailUrl = resolveMediaUrl(baseUrl, video.thumbnail_path);

  return (
    <Pressable
      onPress={() => onPress(video)}
      accessibilityRole="button"
      accessibilityLabel={video.title ?? "Short"}
      style={[
        styles.card,
        { width: CARD_WIDTH, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surfaceRaised },
      ]}
    >
      {thumbnailUrl ? (
        <Image source={{ uri: thumbnailUrl }} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
          <Icon name="zap" size={28} color={theme.colors.textMuted} />
        </View>
      )}
      {video.title ? (
        <View style={styles.captionWrap}>
          <Text numberOfLines={2} style={styles.caption}>
            {video.title}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    aspectRatio: 9 / 15,
    overflow: "hidden",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  captionWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    paddingTop: 24,
    // Same fixed-chrome-on-media convention as `player/playerChrome.ts` — a caption over a
    // thumbnail image needs a dimming scrim regardless of app theme, not a themed surface color.
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  caption: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "700",
    lineHeight: 14,
  },
});
