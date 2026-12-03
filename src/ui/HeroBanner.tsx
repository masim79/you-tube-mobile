import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import type { Video } from "../api/videos";
import { useSavedState } from "../engagement/useSavedState";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";

export interface HeroBannerProps {
  video: Video;
  onPress: (video: Video) => void;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
}

// The white/translucent-white literals below are the same documented exception
// `player/playerChrome.ts` carries: this card's accent-gradient background is a fixed promo
// surface, the same vivid colors in both app themes (matching the prototype, which uses one
// identical gradient for dark and light), not a themed surface a token would correctly flip for -
// reusing theme.colors.text/accentContrast here would be the semantic mismatch, not the fix.

/**
 * The featured-video callout above the main feed (prototype's `.hero` section, owner request
 * 2026-12-03). Deliberately features a real, clickable video rather than static marketing copy
 * with nowhere to go — the caller passes the current feed's own top item (`Home`'s `items[0]`),
 * so "Watch now" and the save toggle are both real actions against a real video, not decoration.
 */
export function HeroBanner({ video, onPress, isAuthenticated, onRequireAuth }: HeroBannerProps) {
  const theme = useTheme();
  const { isSaved, toggleSave } = useSavedState(video.id, isAuthenticated, onRequireAuth);

  return (
    <Pressable
      onPress={() => onPress(video)}
      accessibilityRole="button"
      accessibilityLabel={video.title ?? "Featured video"}
      style={[styles.card, { borderRadius: theme.radius.lg, marginBottom: theme.spacing[4] }]}
    >
      <LinearGradient
        colors={[theme.colors.accent, theme.colors.accentPurple, theme.colors.accentCyan]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: theme.radius.lg }]}
      />
      <View pointerEvents="none" style={styles.decoCircle} />

      <View style={{ padding: theme.spacing[4] }}>
        <View style={[styles.tag, { borderRadius: theme.radius.pill, paddingHorizontal: theme.spacing[3] }]}>
          <Text style={styles.tagText}>FEATURED</Text>
        </View>

        <Text numberOfLines={2} style={[styles.title, { marginTop: theme.spacing[3] }]}>
          {video.title ?? "Watch now"}
        </Text>
        {video.channel_name ? (
          <Text numberOfLines={1} style={[styles.subtitle, { marginTop: theme.spacing[1] }]}>
            {video.channel_name}
          </Text>
        ) : null}

        <View style={[styles.row, { marginTop: theme.spacing[4] }]}>
          <Pressable
            onPress={() => onPress(video)}
            style={[styles.pill, styles.pillSolid, { borderRadius: theme.radius.pill, paddingHorizontal: theme.spacing[4] }]}
          >
            <Icon name="play" size={15} color={theme.colors.accent} />
            <Text style={[styles.pillText, { color: theme.colors.accent, marginLeft: theme.spacing[1] }]}>Watch now</Text>
          </Pressable>
          <Pressable
            onPress={() => void toggleSave()}
            style={[
              styles.pill,
              styles.pillOutline,
              { borderRadius: theme.radius.pill, paddingHorizontal: theme.spacing[4], marginLeft: theme.spacing[2] },
            ]}
          >
            <Icon name={isSaved ? "check" : "plus"} size={15} color="#FFFFFF" />
            <Text style={[styles.pillText, { color: "#FFFFFF", marginLeft: theme.spacing[1] }]}>
              {isSaved ? "Saved" : "Save"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
  },
  decoCircle: {
    position: "absolute",
    right: -50,
    top: -60,
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255,255,255,0.3)",
  },
  tag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingVertical: 4,
  },
  tagText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
    maxWidth: "80%",
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    height: 40,
  },
  pillSolid: {
    backgroundColor: "#FFFFFF",
  },
  pillOutline: {
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  pillText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
});
