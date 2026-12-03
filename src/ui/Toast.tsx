import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "../theme/ThemeProvider";

const VISIBLE_MS = 2200;
const FADE_MS = 200;

interface ToastContextValue {
  /** Shows a short, auto-dismissing confirmation pill (prototype's `toast()` helper — "Saved to
   * Watch later", "Link copied", etc.) instead of a blocking `Alert.alert`, owner request
   * 2026-12-03. Calling this again while one is visible replaces its message and restarts the
   * timer, same as the prototype's own `clearTimeout`-then-`setTimeout` behavior. */
  show: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast() must be called within a <ToastProvider>");
  return ctx;
}

/** Mounted once at the app root (`_layout.tsx`), beside `<MiniPlayer/>` — see that file's own
 * comment on why root-level overlays sit next to `<Bootstrap/>` rather than inside its `<Stack/>`. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (next: string) => {
      setMessage(next);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      Animated.timing(opacity, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
      hideTimer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() => {
          setMessage(null);
        });
      }, VISIBLE_MS);
    },
    [opacity]
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {message ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.container,
            {
              bottom: Math.max(insets.bottom, theme.spacing[4]) + theme.spacing[6],
              opacity,
              transform: [{ translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={{
              backgroundColor: theme.colors.text,
              color: theme.colors.bg,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.spacing[4],
              paddingVertical: theme.spacing[2],
              fontFamily: theme.fontFamily,
              fontSize: theme.fontSize.sm,
              fontWeight: "700",
              overflow: "hidden",
            }}
          >
            {message}
          </Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
});
