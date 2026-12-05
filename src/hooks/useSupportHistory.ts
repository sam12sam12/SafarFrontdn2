import { useMemo, useState } from "react";

import { getSupportConversation } from "@/lib/api/supportApi";
import type { SupportMessage } from "@/lib/api/types";

type HistoryState = {
  conversationId?: string;
  older: SupportMessage[];
  exhausted: boolean;
};

/** Merges the polled newest page with older pages fetched on demand. Pages are
 * deduped by server id and kept in chronological order, so a 5s refresh of the
 * newest page never drops what the user loaded above it. Each conversation
 * carries its own older-page bucket, reset by identity rather than by an
 * effect (no cascading state write on navigation). */
export function useSupportHistory(
  conversationId?: string,
  newest: SupportMessage[] = [],
  /** The newest page's own `hasMoreMessages`, so a short thread never shows a
   * "load earlier" control that has nothing behind it. */
  newestHasMore?: boolean,
) {
  const [state, setState] = useState<HistoryState>({
    conversationId,
    older: [],
    exhausted: false,
  });
  const [loadingOlder, setLoadingOlder] = useState(false);

  const isCurrent = state.conversationId === conversationId;
  const older = useMemo(() => (isCurrent ? state.older : []), [isCurrent, state.older]);
  const exhausted = isCurrent ? state.exhausted : false;

  const messages = useMemo(() => {
    const byId = new Map<string, SupportMessage>();
    for (const message of [...older, ...newest]) byId.set(message.id, message);
    return [...byId.values()].sort((a, b) => {
      const delta = Date.parse(a.at) - Date.parse(b.at);
      return Number.isFinite(delta) && delta !== 0 ? delta : a.id.localeCompare(b.id);
    });
  }, [older, newest]);

  async function loadOlder() {
    if (!conversationId || loadingOlder || exhausted) return;
    const cursor = older[0]?.at ?? messages[0]?.at;
    if (!cursor) return;

    setLoadingOlder(true);
    try {
      const page = await getSupportConversation(conversationId, { before: cursor });
      const known = new Set(messages.map((message) => message.id));
      const next = page.messages.filter((message) => !known.has(message.id));
      setState((current) => {
        const base = current.conversationId === conversationId ? current.older : [];
        const knownOlder = new Set(base.map((message) => message.id));
        return {
          conversationId,
          older: [...next.filter((message) => !knownOlder.has(message.id)), ...base],
          exhausted: !page.hasMoreMessages,
        };
      });
    } catch {
      // The 5s refresh keeps the thread alive; a failed older-page tap just
      // leaves the control in place to retry.
    } finally {
      setLoadingOlder(false);
    }
  }

  return {
    messages,
    loadOlder,
    loadingOlder,
    hasOlder: newestHasMore !== false && !exhausted,
  };
}
