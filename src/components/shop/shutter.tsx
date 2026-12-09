"use client";

import { useEffect, useState } from "react";

// True once the shutter has lifted in this browser tab. Module state survives client-side
// navigation but resets on a full page load, so the shutter opens once per visit.
let lifted = false;

/** The roll-up store shutter over the window: lifts once on the first load of the page. */
export function Shutter() {
  const [show] = useState(() => !lifted);
  useEffect(() => {
    lifted = true;
  }, []);
  if (!show) return null;
  return <div aria-hidden="true" className="shutter pointer-events-none absolute inset-0" />;
}
