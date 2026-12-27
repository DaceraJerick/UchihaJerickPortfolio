import * as React from "react";
import { Monitor, PlayCircle, Smartphone } from "lucide-react";

import type { Project } from "@/data/portfolio";

function videoUrl(file: string) {
  return `${import.meta.env.BASE_URL}projects/videos/${file}`;
}

/**
 * The project's demo videos: one large player and a picker. Visitors choose which demo to
 * watch; switching stops the other one. Videos only download when played.
 */
export function DemoVideos({ project }: { project: Project }) {
  const videos = project.videos ?? [];
  const [active, setActive] = React.useState(0);
  const [autoPlay, setAutoPlay] = React.useState(false);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  if (!videos.length) return null;
  const current = videos[Math.min(active, videos.length - 1)];
  const portrait = current.orientation === "portrait";

  const choose = (i: number) => {
    if (i === active) return;
    setActive(i);
    setAutoPlay(true); // the visitor asked for this video, so start it
  };

  // Arrow keys move between the picker cards, like a tab list.
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + videos.length) % videos.length;
    tabRefs.current[next]?.focus();
    choose(next);
  };

  return (
    <section id="demo" className="scroll-mt-24 border-t border-border py-10 sm:py-14">
      <div className="mb-2 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary">
        <PlayCircle className="h-4 w-4" /> Watch the demo
      </div>
      <p className="mb-6 max-w-[640px] text-[15px] leading-relaxed text-muted-foreground">
        {videos.length > 1
          ? `Pick a demo to see ${project.title} in action.`
          : `See ${project.title} in action.`}
      </p>

      {videos.length > 1 && (
        <div role="tablist" aria-label="Choose a demo" className="mb-5 grid gap-3 sm:grid-cols-2">
          {videos.map((v, i) => {
            const selected = i === active;
            const Icon = /mobile|phone/i.test(v.title) ? Smartphone : Monitor;
            return (
              <button
                key={v.file}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`demo-tab-${i}`}
                aria-selected={selected}
                aria-controls="demo-player"
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={`group flex min-w-0 items-center gap-3 rounded-xl border p-2.5 pr-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selected
                    ? "border-primary/60 bg-primary/10 shadow-[0_10px_30px_-16px_var(--accent-glow)]"
                    : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/40"
                }`}
              >
                <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-black sm:w-28">
                  <img
                    src={videoUrl(v.poster)}
                    alt=""
                    className={`h-full w-full object-cover transition-opacity ${selected ? "opacity-100" : "opacity-70 group-hover:opacity-100"}`}
                    loading="lazy"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${selected ? "bg-primary text-primary-foreground" : "bg-black/60 text-white"}`}
                    >
                      <PlayCircle className="h-4 w-4" />
                    </span>
                  </span>
                  {v.duration && (
                    <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 text-[10px] font-semibold tabular-nums text-white">
                      {v.duration}
                    </span>
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={`flex items-center gap-1.5 text-sm font-semibold ${selected ? "text-primary" : "text-foreground"}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{v.title}</span>
                  </span>
                  {v.summary && (
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted-foreground">
                      {v.summary}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div
        id="demo-player"
        role={videos.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={videos.length > 1 ? `demo-tab-${active}` : undefined}
        className={portrait ? "mx-auto w-full max-w-[320px]" : "min-w-0"}
      >
        <div
          className={`overflow-hidden bg-black shadow-[0_30px_60px_-30px_var(--accent-glow)] ${
            portrait
              ? "rounded-[2rem] border-[6px] border-secondary"
              : "rounded-xl border border-border"
          }`}
        >
          {/* key: a new element per video, so switching stops the previous one */}
          <video
            key={current.file}
            className={`w-full bg-black object-contain ${portrait ? "aspect-[9/20]" : "aspect-video"}`}
            src={videoUrl(current.file)}
            poster={videoUrl(current.poster)}
            controls
            playsInline
            preload="none"
            autoPlay={autoPlay}
          >
            Your browser can't play this video.
          </video>
        </div>
        <p className="mt-3 text-center text-sm font-semibold">
          {current.title}
          {current.duration && (
            <span className="font-normal text-muted-foreground"> · {current.duration}</span>
          )}
        </p>
      </div>
    </section>
  );
}
