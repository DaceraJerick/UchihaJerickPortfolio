import * as React from "react";
import { MapPin, X } from "lucide-react";

import { shareCity } from "@/lib/visitorLocations";

const STORAGE_KEY = "visitor-location";

function read() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return "unavailable";
  }
}

function remember(value: "shared" | "declined") {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignore */
  }
}

/**
 * A small, dismissible banner that asks visitors to share their city.
 * The browser's location prompt appears only after they click "Share city".
 * Asked once per browser; nothing is saved if they decline.
 */
export function LocationConsent() {
  const [show, setShow] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (read() || !("geolocation" in navigator)) return;
    const t = window.setTimeout(() => setShow(true), 5000);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  const decline = () => {
    remember("declined");
    setShow(false);
  };

  const accept = async () => {
    setBusy(true);
    try {
      const place = await shareCity();
      remember("shared");
      setDone(`Thanks! Saved: ${place.city}, ${place.country}.`);
      window.setTimeout(() => setShow(false), 3000);
    } catch {
      // Blocked, unavailable or failed: don't ask again.
      remember("declined");
      setShow(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Share your city"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-sm rounded-lg border border-border bg-card p-4 text-sm shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)] sm:left-6 sm:right-auto sm:mx-0"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
          <MapPin className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          {done ? (
            <p className="pt-1.5 text-foreground">{done}</p>
          ) : (
            <>
              <p className="font-semibold text-foreground">Where are you visiting from?</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Share your city so I can see where visitors come from. Only your city and country
                are saved, never your exact location or anything about you.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={accept}
                  disabled={busy}
                  className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity disabled:opacity-60"
                >
                  {busy ? "Sharing…" : "Share city"}
                </button>
                <button
                  type="button"
                  onClick={decline}
                  disabled={busy}
                  className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-foreground hover:border-primary/50"
                >
                  No thanks
                </button>
              </div>
            </>
          )}
        </div>
        {!done && (
          <button
            type="button"
            onClick={decline}
            aria-label="Close"
            className="rounded p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
