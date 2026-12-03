import { useState } from "react";

import { addToWatchLater, removeFromWatchLater } from "../api/videos";
import { useApiClient } from "../api/useApiClient";
import { useToast } from "../ui/Toast";

export interface UseSavedStateResult {
  isSaved: boolean;
  savePending: boolean;
  toggleSave: () => Promise<void>;
}

/**
 * Watch-later save/unsave against `POST`/`DELETE /videos/{id}/watch-later`
 * — extracted out of `ActionPills` (M1 chunk 6) for the same reason
 * `useVideoReaction` was (see that file's doc comment): M4 chunk 1's
 * Shorts action rail reuses this exact call rather than a second copy.
 *
 * A successful toggle shows a `Toast` confirmation (owner request
 * 2026-12-03, "Vidora" redesign — exactly the "Saved to Watch later"
 * example `Toast`'s own doc comment names) — this was previously silent on
 * success, every caller's own visible state change (a filled Save pill)
 * being the only feedback. A failed toggle stays silent and just rolls
 * back optimistically, unchanged — that's the one's existing, intentional
 * "idempotent, so don't bother the viewer" behavior, not something this
 * pass is touching.
 */
export function useSavedState(
  videoId: string | null | undefined,
  isAuthenticated: boolean,
  onRequireAuth: () => void
): UseSavedStateResult {
  const client = useApiClient();
  const toast = useToast();
  const [isSaved, setIsSaved] = useState(false);
  const [savePending, setSavePending] = useState(false);

  async function toggleSave(): Promise<void> {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    if (!videoId || savePending) return;
    const next = !isSaved;
    setIsSaved(next);
    setSavePending(true);
    try {
      if (next) {
        await addToWatchLater(client, videoId);
      } else {
        await removeFromWatchLater(client, videoId);
      }
      toast.show(next ? "Saved to Watch later" : "Removed from Watch later");
    } catch {
      setIsSaved(!next);
    } finally {
      setSavePending(false);
    }
  }

  return { isSaved, savePending, toggleSave };
}
