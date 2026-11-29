import * as React from "react";
import { useRouterState } from "@tanstack/react-router";

declare global {
  interface Window {
    goatcounter?: { count?: (vars: { path: string; title?: string }) => void };
  }
}

/**
 * Sends one anonymous GoatCounter page view per route change. The site is a single-page app,
 * so the script's own on-load counting (turned off in index.html) would only see the first page.
 */
export function Analytics() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  React.useEffect(() => {
    const send = () => window.goatcounter?.count?.({ path: pathname, title: document.title });
    if (window.goatcounter?.count) {
      send();
      return;
    }
    // The script loads async; count as soon as it is ready.
    const script = document.getElementById("goatcounter");
    script?.addEventListener("load", send, { once: true });
    return () => script?.removeEventListener("load", send);
  }, [pathname]);

  return null;
}
