import type { Href } from "expo-router";

/**
 * Shared by the in-app inbox's tap handler (`src/notifications/NotificationsSheet.tsx`)
 * and the push-tap listener (`src/notifications/pushRegistration.ts`'s
 * `useNotificationListeners`) — exactly one mapping from a notification's
 * `{type, payload}` to a route, per the task brief ("factor this into one
 * shared function both call, don't duplicate it").
 */
export interface NotificationLike {
  type?: string;
  payload?: Record<string, unknown>;
}

/**
 * `video_published`'s payload is `{video_id, channel_id}` — read from
 * `vendor/you-tube/backend/app/services/notifications.py`'s
 * `_resolve_channel_and_payload` (the only source of truth for this shape;
 * it isn't in `contracts/openapi.yaml` beyond `payload: object`) — so this
 * opens the watch screen directly on `video_id`, no channel lookup needed.
 *
 * `community_post`'s payload used to be just `{post_id, channel_id}` (same
 * source) — not buildable against the current contract, since the only
 * channel screen route (`/channel/[handle]`) and the only channel lookup
 * (`GET /channels/{handle}`) are keyed by `handle`, and there was no `GET
 * /channels/{id}` (only `PATCH`, owner-only) or `GET /posts/{id}` to
 * resolve a `channel_id` to a `handle`. **Fixed server-side** (`you-tube`
 * `app/services/notifications.py`'s `_resolve_channel_and_payload`,
 * 2026-11-24): the payload now also carries `channel_handle`, denormalized
 * onto it the same way `Video.channel_handle` already solves the identical
 * problem for videos — so this opens the channel screen directly, no id
 * lookup needed on this side either. Older, already-delivered
 * notifications created before this fix won't have `channel_handle` in
 * their payload (`payload` is a frozen JSON blob, never backfilled) —
 * those still correctly resolve to `null` rather than guessing a route.
 *
 * `live_started`'s payload is `{channel_id, channel_handle, stream_id}` —
 * added server-side for M4's go-live notification (`you-tube`
 * `app/services/live.py`'s `_apply_on_publish`, 2026-11-24; the gap
 * `src/app/live/[channelId].tsx`'s own doc comment already anticipated:
 * "the go-live push notification's deep link, not having either [channelName
 * or channelHandle], falls back to a generic 'Live' heading"). Opens
 * `/live/[channelId]` directly on `channel_id` — the same route the
 * Channel screen's own live banner pushes to — passing `channelHandle`
 * along as a param now that it's actually available, so this no longer
 * needs that generic-heading fallback. `channelName` isn't in the payload
 * (no video/post-style denormalization carries a display name), so the
 * screen still falls back to the handle for its heading, same as before.
 *
 * `reply`/`mention` are valid `Notification.type` values in the schema but
 * nothing server-side enqueues them yet
 * (`backend/app/jobs/notify_subscribers.py`'s own docstring: "not enqueued
 * by anything yet"), so there's no real payload shape to route from either
 * — also `null`.
 */
export function getNotificationRoute(notification: NotificationLike): Href | null {
  const payload = notification.payload ?? {};
  if (notification.type === "video_published") {
    const videoId = payload.video_id;
    if (typeof videoId === "string" && videoId.length > 0) {
      return `/watch/${videoId}` as Href;
    }
  }
  if (notification.type === "community_post") {
    const channelHandle = payload.channel_handle;
    if (typeof channelHandle === "string" && channelHandle.length > 0) {
      return `/channel/${channelHandle}` as Href;
    }
  }
  if (notification.type === "live_started") {
    const channelId = payload.channel_id;
    if (typeof channelId === "string" && channelId.length > 0) {
      const channelHandle = payload.channel_handle;
      return {
        pathname: "/live/[channelId]",
        params:
          typeof channelHandle === "string" && channelHandle.length > 0
            ? { channelId, channelHandle }
            : { channelId },
      } as Href;
    }
  }
  return null;
}
