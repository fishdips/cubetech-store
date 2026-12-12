"use client";

import { useEffect, useRef } from "react";

/**
 * Ref for a modal <dialog> that closes when its page goes away. Next keeps the previous page
 * alive but hidden after a navigation; a dialog left open there would still block every click
 * on the new page. React runs effect clean-ups when a page is hidden, so closing here covers
 * links and the browser's Back button alike.
 */
export function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);
  return ref;
}
