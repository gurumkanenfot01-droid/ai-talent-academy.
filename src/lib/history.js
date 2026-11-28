// Back-button helpers.
// 1) Overlays (lesson player, search, menus, explanations) add a history entry while open, so the
//    phone/browser Back button closes the overlay instead of leaving the page.
// 2) We count in-app page visits, so the on-page Back button can go to the previous page when
//    there is one, or to the parent section when the page was opened directly.
import { useEffect, useRef } from "react";

// Each in-app page gets a position number in its history entry: 0 for the first page in this tab.
let pos = 0;
if (typeof window !== "undefined") {
  if (history.state?.idx == null) history.replaceState({ ...(history.state || {}), idx: 0 }, "");
  pos = history.state.idx;
  addEventListener("hashchange", () => {
    if (history.state?.idx == null) history.replaceState({ ...(history.state || {}), idx: pos + 1 }, "");
    pos = history.state.idx;
  });
}
export const canGoBack = () => (history.state?.idx ?? 0) > 0;
export function goBack(fallback) {
  if (canGoBack()) history.back();
  else location.hash = fallback;
}

let seq = 0;
// While `open` is true, Back closes the overlay. Closing it another way removes the extra entry.
export function useBackClose(open, onClose) {
  const id = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    id.current = `ov${++seq}`;
    history.pushState({ ...(history.state || {}), overlay: id.current }, ""); // same idx: not a new page
    const mine = id.current;
    const onPop = () => { if (history.state?.overlay !== mine) { id.current = null; close.current?.(); } };
    addEventListener("popstate", onPop);
    return () => {
      removeEventListener("popstate", onPop);
      // closed by a button (not by Back): drop the entry we added
      if (id.current === mine && history.state?.overlay === mine) { id.current = null; history.back(); }
    };
  }, [open]);
}
