"use client";

import { useEffect } from "react";
import { visitorId } from "@/lib/visitor";

// Once per page load, even if React runs the effect twice (as it does in development).
let sent = false;

/** Tells the API the page was opened. Renders nothing, and never gets in the visitor's way. */
export function VisitCounter() {
  useEffect(() => {
    if (sent) return;
    sent = true;
    const id = visitorId();
    if (!id) return;
    fetch("/backend/visits", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        visitorId: id,
        referrer: document.referrer.slice(0, 2000) || undefined,
        ref: new URLSearchParams(window.location.search).get("ref")?.slice(0, 200) || undefined,
      }),
      keepalive: true,
    }).catch(() => {});
  }, []);
  return null;
}
