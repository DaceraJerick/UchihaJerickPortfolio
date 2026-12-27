import * as React from "react";
import { ArrowUpRight, Github } from "lucide-react";

const USERNAME = "DaceraJerick";
// Exact data saved at deploy time from GitHub's official API (private contributions included),
// by scripts/fetch-contributions.mjs. Missing when the deploy had no token.
const LOCAL = `${import.meta.env.BASE_URL}github-contributions.json`;
// Fallback: public contributions API (no token needed), which only sees public activity.
const API = `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`;

async function loadDays(url: string): Promise<Day[]> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  const data = (await r.json()) as { contributions?: Day[] };
  const days = (data.contributions ?? []).filter((d) => d && d.date);
  if (!days.length) throw new Error("empty");
  return days;
}
const PROFILE = `https://github.com/${USERNAME}`;

interface Day {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface Stats {
  total: number;
  activeDays: number;
  longestStreak: number;
  currentStreak: number;
}

const LEVEL_CLASS = [
  "bg-secondary",
  "bg-primary/25",
  "bg-primary/45",
  "bg-primary/70",
  "bg-primary",
] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function computeStats(days: Day[]): Stats {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Current streak: count back from the latest day; today may still be empty.
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue;
    else break;
  }
  return {
    total: days.reduce((sum, d) => sum + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
    longestStreak: longest,
    currentStreak: current,
  };
}

/** Group days into week columns (Sunday first), padding the first week. */
function toWeeks(days: Day[]): (Day | null)[][] {
  const weeks: (Day | null)[][] = [];
  let week: (Day | null)[] = [];
  const firstDow = new Date(`${days[0].date}T00:00:00`).getDay();
  for (let i = 0; i < firstDow; i++) week.push(null);
  for (const d of days) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}

/** Week indexes where a month label goes; skips a label that would crowd the next one. */
function monthLabelWeeks(weeks: (Day | null)[][]): Map<number, number> {
  const starts: { week: number; month: number }[] = [];
  let prev = -1;
  weeks.forEach((week, i) => {
    const first = week.find((d): d is Day => Boolean(d));
    if (!first) return;
    const m = new Date(`${first.date}T00:00:00`).getMonth();
    if (m !== prev) starts.push({ week: i, month: m });
    prev = m;
  });
  const labels = new Map<number, number>();
  starts.forEach((s, k) => {
    const next = starts[k + 1];
    const room = (next ? next.week : weeks.length) - s.week;
    if (room >= 3) labels.set(s.week, s.month);
  });
  return labels;
}

function useContributions() {
  const [state, setState] = React.useState<
    { status: "loading" } | { status: "error" } | { status: "ready"; days: Day[] }
  >({ status: "loading" });

  React.useEffect(() => {
    let cancelled = false;
    loadDays(LOCAL)
      .catch(() => loadDays(API))
      .then((days) => !cancelled && setState({ status: "ready", days }))
      .catch(() => !cancelled && setState({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card p-4">
      <div className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {value}
      </div>
      <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

export function GitHubActivity() {
  const state = useContributions();
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Show the most recent weeks first on narrow screens.
  React.useEffect(() => {
    if (state.status === "ready" && scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [state.status]);

  const ready = state.status === "ready";
  const stats = ready ? computeStats(state.days) : null;
  const weeks = ready ? toWeeks(state.days) : [];
  const labels = monthLabelWeeks(weeks);

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          value={stats ? stats.total.toLocaleString() : "—"}
          label="Contributions in the last year"
        />
        <Stat value={stats ? stats.activeDays : "—"} label="Active days" />
        <Stat value={stats ? `${stats.longestStreak}d` : "—"} label="Longest streak" />
        <Stat value={stats ? `${stats.currentStreak}d` : "—"} label="Current streak" />
      </div>

      <div className="min-w-0 rounded-lg border border-border bg-card p-4 shadow-[0_16px_36px_-20px_var(--accent-glow)] sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <a
            href={PROFILE}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <Github className="h-4 w-4 shrink-0" />
            <span className="truncate">@{USERNAME}</span>
          </a>
          <a
            href={PROFILE}
            target="_blank"
            rel="noreferrer noopener"
            className="group inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-semibold transition-colors hover:border-primary/50 hover:text-primary"
          >
            View on GitHub
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        {state.status === "error" ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Couldn't load contributions right now.{" "}
            <a
              href={PROFILE}
              target="_blank"
              rel="noreferrer noopener"
              className="text-primary hover:underline"
            >
              See them on GitHub
            </a>
            .
          </p>
        ) : (
          <div ref={scrollRef} className="overflow-x-auto pb-1">
            <div className="inline-flex min-w-full flex-col gap-1.5">
              {/* Month labels */}
              <div className="flex gap-[3px] pl-7 text-[10px] text-muted-foreground">
                {(ready ? weeks : Array.from({ length: 53 }, () => [])).map((_, i) => {
                  const month = labels.get(i);
                  const show = month !== undefined;
                  return (
                    <span
                      key={i}
                      className="w-[11px] shrink-0 overflow-visible whitespace-nowrap sm:w-3"
                    >
                      {show ? MONTHS[month] : ""}
                    </span>
                  );
                })}
              </div>
              <div className="flex gap-[3px]">
                {/* Weekday labels */}
                <div className="mr-1 flex w-6 shrink-0 flex-col gap-[3px] text-[10px] text-muted-foreground">
                  {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
                    <span key={i} className="h-[11px] leading-[11px] sm:h-3 sm:leading-3">
                      {d}
                    </span>
                  ))}
                </div>
                {(ready ? weeks : Array.from({ length: 53 }, () => Array<null>(7).fill(null))).map(
                  (week, wi) => (
                    <div key={wi} className="flex shrink-0 flex-col gap-[3px]">
                      {Array.from({ length: 7 }, (_, di) => {
                        const d = week[di];
                        return (
                          <span
                            key={di}
                            title={
                              d
                                ? `${d.count} contribution${d.count === 1 ? "" : "s"} on ${new Date(
                                    `${d.date}T00:00:00`,
                                  ).toLocaleDateString(undefined, {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })}`
                                : undefined
                            }
                            className={`h-[11px] w-[11px] rounded-[3px] sm:h-3 sm:w-3 ${
                              d
                                ? (LEVEL_CLASS[d.level] ?? LEVEL_CLASS[0])
                                : ready
                                  ? "bg-transparent"
                                  : "animate-pulse bg-secondary"
                            }`}
                          />
                        );
                      })}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground">
          Less
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={`h-3 w-3 rounded-[3px] ${c}`} />
          ))}
          More
        </div>
      </div>
    </div>
  );
}
