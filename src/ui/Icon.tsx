import React from "react";
import { Ionicons } from "@expo/vector-icons";

/**
 * Names match `theme/Mobile App Prototype.html`'s inline-SVG sprite (`i-home`, `i-zap`, …, minus
 * the `i-` prefix) one-for-one, so a component can be written straight from the prototype's own
 * markup. Each maps to a real `@expo/vector-icons` Ionicons glyph — checked against the installed
 * package's own glyph map (`node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/
 * glyphmaps/Ionicons.json`) before picking a name, not guessed from Ionicons' docs alone.
 */
const MAP = {
  home: "home-outline",
  zap: "flash-outline",
  tv: "tv-outline",
  user: "person-outline",
  compass: "compass-outline",
  history: "time-outline",
  list: "list-outline",
  clock: "time-outline",
  like: "thumbs-up-outline",
  dislike: "thumbs-down-outline",
  search: "search-outline",
  mic: "mic-outline",
  sun: "sunny-outline",
  moon: "moon-outline",
  plus: "add",
  menu: "menu-outline",
  bell: "notifications-outline",
  upload: "cloud-upload-outline",
  download: "cloud-download-outline",
  play: "play",
  pause: "pause",
  trend: "trending-up-outline",
  grid: "grid-outline",
  trophy: "trophy-outline",
  news: "newspaper-outline",
  music: "musical-notes-outline",
  monitor: "desktop-outline",
  cap: "school-outline",
  globe: "globe-outline",
  car: "car-outline",
  share: "share-social-outline",
  bookmark: "bookmark-outline",
  more: "ellipsis-horizontal",
  msg: "chatbubble-outline",
  send: "send-outline",
  back: "chevron-back-outline",
  chev: "chevron-forward-outline",
  down: "chevron-down-outline",
  check: "checkmark-outline",
  x: "close-outline",
  users: "people-outline",
  link: "link-outline",
  lock: "lock-closed-outline",
  film: "film-outline",
  image: "image-outline",
  cc: "logo-closed-captioning",
  settings: "settings-outline",
  expand: "expand-outline",
  video: "videocam-outline",
  live: "radio-outline",
  warn: "warning-outline",
  volume: "volume-high-outline",
  mute: "volume-mute-outline",
  loop: "refresh-outline",
  contract: "contract-outline",
  pip: "copy-outline",
  minimize: "chevron-down-outline",
  heart: "heart",
  mention: "at-circle-outline",
} as const satisfies Record<string, React.ComponentProps<typeof Ionicons>["name"]>;

export type IconName = keyof typeof MAP;

export interface IconProps {
  name: IconName;
  size?: number;
  /** No default on purpose — every call site should pass a real `theme.colors.*` value rather
   * than silently rendering in Ionicons' own default black, which would be wrong in dark theme. */
  color: string;
}

/** Thin wrapper over `@expo/vector-icons`'s `Ionicons` — see `MAP` above for the name mapping. */
export function Icon({ name, size = 22, color }: IconProps) {
  return <Ionicons name={MAP[name]} size={size} color={color} />;
}
