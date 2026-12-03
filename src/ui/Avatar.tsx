import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { useTheme } from "../theme/ThemeProvider";

export interface AvatarProps {
  uri: string | null;
  /** Used for the initial-letter fallback and the accessibility label. */
  name: string;
  size?: number;
}

/** Same `hash(name) -> hue` idea the prototype/web app use (`hueOf`/`hashHue`) so a list of many
 * channels with no avatar image reads as visually distinct at a glance, instead of every fallback
 * being the same flat neutral circle. */
function hashHue(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 360;
}

/** Circular channel avatar, falling back to an initial letter on a per-name hued circle when
 * there's no image (mirrors `vendor/you-tube/frontend/src/app/ui/avatar/`). */
export function Avatar({ uri, name, size = 36 }: AvatarProps) {
  const theme = useTheme();
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={dimension}
        accessibilityLabel={name}
        accessibilityIgnoresInvertColors
      />
    );
  }

  const hue = hashHue(name);
  const lightness = theme.name === "dark" ? "70%" : "62%";

  return (
    <View
      style={[styles.fallback, dimension, { backgroundColor: `hsl(${hue}, 85%, ${lightness})` }]}
      accessibilityLabel={name}
    >
      <Text style={{ color: "#06101F", fontSize: size * 0.4, fontWeight: "700" }}>
        {name.trim().charAt(0).toUpperCase() || "?"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: "center",
    justifyContent: "center",
  },
});
