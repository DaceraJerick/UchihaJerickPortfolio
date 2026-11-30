import * as React from "react";
import { Eye, MapPin, X } from "lucide-react";

import { fetchTopPlaces, type PlaceCount } from "@/lib/visitorLocations";

// GoatCounter's public counter API. Needs "Allow adding visitor counts on your website"
// turned on in the GoatCounter settings.
const COUNTER = "https://dacerajerick.goatcounter.com/counter/TOTAL.json";

type Counts = { total: string; month: string; today: string };
type State = { status: "idle" | "loading" | "error" } | { status: "ready"; counts: Counts };

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

async function getCount(params = "") {
  const r = await fetch(`${COUNTER}${params}`);
  if (!r.ok) throw new Error(String(r.status));
  const data = (await r.json()) as { count?: string };
  return data.count ?? "0";
}

/**
 * Easter egg: the period at the end of the hero headline. Clicking it shows the site's
 * visit counts from GoatCounter in a small popover.
 */
export function SecretVisitCounter() {
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<State>({ status: "idle" });
  // Cities that visitors chose to share (null = still loading or unavailable).
  const [places, setPlaces] = React.useState<PlaceCount[] | null>(null);
  const wrapRef = React.useRef<HTMLSpanElement>(null);

  const load = React.useCallback(() => {
    setState({ status: "loading" });
    const now = new Date();
    const monthAgo = new Date(now.getTime() - 29 * 864e5);
    Promise.all([
      getCount(),
      getCount(`?start=${ymd(monthAgo)}&end=${ymd(now)}`),
      getCount(`?start=${ymd(now)}&end=${ymd(now)}`),
    ])
      .then(([total, month, today]) =>
        setState({ status: "ready", counts: { total, month, today } }),
      )
      .catch(() => setState({ status: "error" }));
    setPlaces(null);
    fetchTopPlaces()
      .then(setPlaces)
      .catch(() => setPlaces([]));
  }, []);

  const toggle = () => {
    setOpen((o) => {
      if (!o) load();
      return !o;
    });
  };

  // Close on outside click or Escape.
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        onClick={toggle}
        aria-label="Show visit count"
        aria-expanded={open}
        className="cursor-text border-0 bg-transparent p-0 font-[inherit] text-inherit focus-visible:outline-none"
      >
        .
      </button>

      {open && (
        <span
          role="dialog"
          aria-label="Visit count"
          className="fixed inset-x-4 top-24 z-50 block sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:z-30 sm:mt-2 sm:w-64 rounded-lg border border-border bg-card p-4 text-left font-sans text-sm leading-normal tracking-normal text-foreground shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)]"
        >
          <span className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              <Eye className="h-3.5 w-3.5" /> Visits
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>

          {state.status === "ready" ? (
            <span className="block space-y-2">
              {(
                [
                  ["All time", state.counts.total],
                  ["Last 30 days", state.counts.month],
                  ["Today", state.counts.today],
                ] as const
              ).map(([label, value]) => (
                <span key={label} className="flex items-baseline justify-between gap-3">
                  <span className="text-muted-foreground">{label}</span>
                  <span className="font-display text-lg font-semibold">{value}</span>
                </span>
              ))}
            </span>
          ) : state.status === "error" ? (
            <span className="block text-xs text-muted-foreground">
              Couldn't load the count right now.
            </span>
          ) : (
            <span className="block text-xs text-muted-foreground">Loading…</span>
          )}

          <span className="mt-4 block border-t border-border pt-3">
            <span className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              <MapPin className="h-3.5 w-3.5" /> Top locations
            </span>
            {places === null ? (
              <span className="block text-xs text-muted-foreground">Loading…</span>
            ) : places.length === 0 ? (
              <span className="block text-xs text-muted-foreground">No shared locations yet.</span>
            ) : (
              <span className="block space-y-1.5">
                {places.slice(0, 5).map((p) => (
                  <span
                    key={`${p.city}|${p.region}|${p.country}`}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <span className="min-w-0 truncate text-muted-foreground">
                      {p.city}
                      {p.region ? `, ${p.region}` : ""}
                      {p.country !== "Philippines" ? `, ${p.country}` : ""}
                    </span>
                    <span className="shrink-0 font-semibold">{p.visits}</span>
                  </span>
                ))}
              </span>
            )}
          </span>
        </span>
      )}
    </span>
  );
}
