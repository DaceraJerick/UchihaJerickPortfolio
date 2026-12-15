import * as React from "react";
import { ChevronDown, Music2, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";

import { playlist } from "@/data/playlist";

/* ---------- Minimal types for the YouTube IFrame API ---------- */
interface YTPlayer {
  loadVideoById(id: string): void;
  cueVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
}
interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      width?: string | number;
      height?: string | number;
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number; BUFFERING: number };
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      if (window.YT) resolve(window.YT);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    s.onerror = () => {
      apiPromise = null;
      reject(new Error("YouTube player could not load"));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

function fmt(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* ---------- Shared state so the disc can open the player from anywhere ---------- */
interface MusicCtx {
  open: boolean;
  playing: boolean;
  toggleOpen: () => void;
}
const Ctx = React.createContext<MusicCtx>({ open: false, playing: false, toggleOpen: () => {} });
export const useMusic = () => React.useContext(Ctx);

/** Animated bars shown next to the song that is playing. */
function Equalizer({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-sm bg-[#1ed760] ${active ? "animate-eq" : "h-1"}`}
          style={active ? { animationDelay: `${i * 0.18}s` } : undefined}
        />
      ))}
    </span>
  );
}

/**
 * Spotify-style player for the hidden playlist. Music keeps playing across pages while
 * the panel is open or minimized; closing it stops the music.
 */
export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [minimized, setMinimized] = React.useState(false);
  const [track, setTrack] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  const hostRef = React.useRef<HTMLDivElement>(null);
  const playerRef = React.useRef<YTPlayer | null>(null);
  const trackRef = React.useRef(0);
  const candidateRef = React.useRef(0); // which upload of the current song is loaded
  const failedRef = React.useRef(0); // songs skipped in a row because none would play

  const song = playlist[track];

  const loadTrack = React.useCallback((i: number, autoplay: boolean) => {
    const n = ((i % playlist.length) + playlist.length) % playlist.length;
    trackRef.current = n;
    candidateRef.current = 0;
    setTrack(n);
    setTime(0);
    setDuration(0);
    setError(null);
    const id = playlist[n].videoIds[0];
    if (autoplay) playerRef.current?.loadVideoById(id);
    else playerRef.current?.cueVideoById(id);
  }, []);

  const next = React.useCallback(() => loadTrack(trackRef.current + 1, true), [loadTrack]);
  const prev = React.useCallback(() => {
    // Like Spotify: restart the song if past 3 seconds, otherwise go back one.
    if ((playerRef.current?.getCurrentTime() ?? 0) > 3) playerRef.current?.seekTo(0, true);
    else loadTrack(trackRef.current - 1, true);
  }, [loadTrack]);

  // Create the YouTube player the first time the panel opens.
  React.useEffect(() => {
    if (!open || playerRef.current || !hostRef.current) return;
    let cancelled = false;
    const el = document.createElement("div");
    hostRef.current.appendChild(el);
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(el, {
          width: "100%",
          height: "100%",
          videoId: playlist[trackRef.current].videoIds[0],
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, controls: 0 },
          events: {
            onReady: () => playerRef.current?.playVideo(),
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.PLAYING) {
                setPlaying(true);
                failedRef.current = 0;
              } else if (e.data === YT.PlayerState.PAUSED) setPlaying(false);
              else if (e.data === YT.PlayerState.ENDED) next();
            },
            onError: () => {
              // This upload can't play here: try the next upload of the same song,
              // then move on to the next song.
              const ids = playlist[trackRef.current].videoIds;
              if (candidateRef.current + 1 < ids.length) {
                candidateRef.current += 1;
                playerRef.current?.loadVideoById(ids[candidateRef.current]);
              } else if (failedRef.current + 1 < playlist.length) {
                failedRef.current += 1;
                next();
              } else {
                setPlaying(false);
                setError("Couldn't play these songs right now.");
              }
            },
          },
        });
      })
      .catch(() => !cancelled && setError("Couldn't load the music player."));
    return () => {
      cancelled = true;
    };
  }, [open, next]);

  // Progress bar.
  React.useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => {
      const p = playerRef.current;
      if (!p?.getDuration) return;
      setTime(p.getCurrentTime() || 0);
      setDuration(p.getDuration() || 0);
    }, 500);
    return () => window.clearInterval(t);
  }, [open]);

  const close = () => {
    playerRef.current?.destroy();
    playerRef.current = null;
    if (hostRef.current) hostRef.current.innerHTML = "";
    setPlaying(false);
    setOpen(false);
    setMinimized(false);
  };

  const toggleOpen = React.useCallback(() => {
    setOpen((o) => {
      if (o) setMinimized((m) => !m); // already open: show or hide the full panel
      return true;
    });
  }, []);

  const togglePlay = () => {
    if (playing) playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (duration) playerRef.current?.seekTo(ratio * duration, true);
  };

  const pct = duration ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <Ctx.Provider value={{ open, playing, toggleOpen }}>
      {children}
      {open && (
        <div
          role="dialog"
          aria-label="Music player"
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-white/10 bg-[#121212] text-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[360px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-b from-[#1f3d2b] to-[#121212] px-4 pb-2 pt-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
              <Music2 className="h-3.5 w-3.5 text-[#1ed760]" /> Jerick's playlist
            </span>
            <span className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMinimized((m) => !m)}
                aria-label={minimized ? "Show playlist" : "Hide playlist"}
                className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${minimized ? "rotate-180" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Close player and stop music"
                className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </span>
          </div>

          {/* Video. YouTube requires its player to stay visible and at least 200x200 px. */}
          <div className="px-4 pt-2">
            <div className="h-[200px] w-full min-w-[200px] overflow-hidden rounded-lg bg-black">
              <div ref={hostRef} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />
            </div>
          </div>

          {/* Song info, progress and controls */}
          <div className="px-4 pb-4 pt-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[15px] font-bold">{song.title}</div>
                <div className="truncate text-xs text-white/60">{song.artist}</div>
              </div>
              <Equalizer active={playing} />
            </div>

            <div
              role="slider"
              tabIndex={0}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time)}
              onClick={seek}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") playerRef.current?.seekTo(time + 5, true);
                if (e.key === "ArrowLeft") playerRef.current?.seekTo(Math.max(0, time - 5), true);
              }}
              className="group mt-3 h-4 cursor-pointer py-1.5"
            >
              <div className="relative h-1 rounded-full bg-white/20">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-white group-hover:bg-[#1ed760]"
                  style={{ width: `${pct}%` }}
                />
                <div
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 group-hover:opacity-100"
                  style={{ left: `${pct}%` }}
                />
              </div>
            </div>
            <div className="flex justify-between text-[11px] tabular-nums text-white/50">
              <span>{fmt(time)}</span>
              <span>{fmt(duration)}</span>
            </div>

            <div className="mt-1 flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous song"
                className="text-white/70 hover:text-white"
              >
                <SkipBack className="h-5 w-5" fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause" : "Play"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
              >
                {playing ? (
                  <Pause className="h-5 w-5" fill="currentColor" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
                )}
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next song"
                className="text-white/70 hover:text-white"
              >
                <SkipForward className="h-5 w-5" fill="currentColor" />
              </button>
            </div>

            {error && <p className="mt-2 text-center text-xs text-red-300">{error}</p>}
          </div>

          {/* Playlist */}
          {!minimized && (
            <ol className="border-t border-white/10 px-2 py-2">
              {playlist.map((s, i) => {
                const current = i === track;
                return (
                  <li key={s.title}>
                    <button
                      type="button"
                      onClick={() => loadTrack(i, true)}
                      aria-current={current ? "true" : undefined}
                      className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-white/10 ${current ? "bg-white/5" : ""}`}
                    >
                      <span className="w-5 shrink-0 text-center text-xs tabular-nums text-white/50">
                        {current && playing ? <Equalizer active /> : i + 1}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm font-semibold ${current ? "text-[#1ed760]" : "text-white"}`}
                        >
                          {s.title}
                        </span>
                        <span className="block truncate text-xs text-white/60">{s.artist}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </Ctx.Provider>
  );
}
