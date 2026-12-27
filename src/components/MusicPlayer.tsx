import * as React from "react";
import { ChevronDown, Music2, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";

import { playlist } from "@/data/playlist";

/* ---------- Minimal types for Spotify's iFrame API ---------- */
interface PlaybackUpdate {
  data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number };
}
interface SpotifyController {
  loadUri(uri: string): void;
  play(): void;
  togglePlay(): void;
  seek(seconds: number): void;
  destroy(): void;
  addListener(event: "ready", cb: () => void): void;
  addListener(event: "playback_update", cb: (e: PlaybackUpdate) => void): void;
}
interface SpotifyIframeApi {
  createController(
    el: HTMLElement,
    opts: { uri: string; width?: string | number; height?: string | number },
    cb: (controller: SpotifyController) => void,
  ): void;
}
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
  }
}

let apiPromise: Promise<SpotifyIframeApi> | null = null;
function loadSpotifyApi(): Promise<SpotifyIframeApi> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = (api) => resolve(api);
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    s.onerror = () => {
      apiPromise = null;
      reject(new Error("Spotify player could not load"));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

/* ---------- Shared state so the disc can open the player from anywhere ---------- */
interface MusicCtx {
  open: boolean;
  playing: boolean;
  toggleOpen: () => void;
  pause: () => void;
}
const Ctx = React.createContext<MusicCtx>({
  open: false,
  playing: false,
  toggleOpen: () => {},
  pause: () => {},
});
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
 * Spotify-style panel for the hidden playlist, playing through Spotify's official embed
 * (no ads). Music keeps playing across pages; closing the panel stops it.
 */
export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [showList, setShowList] = React.useState(true);
  const [track, setTrack] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const hostRef = React.useRef<HTMLDivElement>(null);
  const controllerRef = React.useRef<SpotifyController | null>(null);
  const trackRef = React.useRef(0);
  const endedRef = React.useRef(false);
  const playingRef = React.useRef(false);

  const loadTrack = React.useCallback((i: number) => {
    const n = ((i % playlist.length) + playlist.length) % playlist.length;
    trackRef.current = n;
    endedRef.current = false;
    setTrack(n);
    setError(null);
    const c = controllerRef.current;
    if (c) {
      c.loadUri(playlist[n].spotifyUri);
      c.play();
    }
  }, []);

  const next = React.useCallback(() => loadTrack(trackRef.current + 1), [loadTrack]);
  const prev = React.useCallback(() => loadTrack(trackRef.current - 1), [loadTrack]);

  // Create the Spotify player the first time the panel opens.
  React.useEffect(() => {
    if (!open || controllerRef.current || !hostRef.current) return;
    let cancelled = false;
    const el = document.createElement("div");
    hostRef.current.appendChild(el);
    loadSpotifyApi()
      .then((api) => {
        if (cancelled) return;
        api.createController(
          el,
          { uri: playlist[trackRef.current].spotifyUri, width: "100%", height: 152 },
          (c) => {
            controllerRef.current = c;
            c.addListener("ready", () => c.play());
            c.addListener("playback_update", (e) => {
              const { isPaused, position, duration } = e.data;
              playingRef.current = !isPaused;
              setPlaying(!isPaused);
              // A song (or 30-second preview) finished: play the next one.
              if (isPaused && duration > 0 && position >= duration - 800 && !endedRef.current) {
                endedRef.current = true;
                next();
              }
            });
          },
        );
      })
      .catch(() => !cancelled && setError("Couldn't load the Spotify player."));
    return () => {
      cancelled = true;
    };
  }, [open, next]);

  const close = () => {
    controllerRef.current?.destroy();
    controllerRef.current = null;
    if (hostRef.current) hostRef.current.innerHTML = "";
    playingRef.current = false;
    setPlaying(false);
    setOpen(false);
    setShowList(true);
  };

  const toggleOpen = React.useCallback(() => {
    setOpen((o) => {
      if (o) setShowList((v) => !v); // already open: show or hide the song list
      return true;
    });
  }, []);

  const togglePlay = () => controllerRef.current?.togglePlay();

  const pause = React.useCallback(() => {
    if (playingRef.current) {
      controllerRef.current?.togglePlay();
    }
  }, []);

  return (
    <Ctx.Provider value={{ open, playing, toggleOpen, pause }}>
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
                onClick={() => setShowList((v) => !v)}
                aria-label={showList ? "Hide playlist" : "Show playlist"}
                className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showList ? "" : "rotate-180"}`}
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

          {/* Spotify's own player: artwork, song, progress */}
          <div className="px-3 pt-1">
            <div
              ref={hostRef}
              className="h-[152px] w-full overflow-hidden rounded-xl bg-[#282828] [&>iframe]:h-[152px] [&>iframe]:w-full"
            />
          </div>

          {/* Previous / play-pause / next for the playlist */}
          <div className="flex items-center justify-center gap-6 px-4 py-3">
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

          {error && <p className="-mt-1 pb-2 text-center text-xs text-red-300">{error}</p>}

          {/* Playlist */}
          {showList && (
            <ol className="border-t border-white/10 px-2 py-2">
              {playlist.map((s, i) => {
                const current = i === track;
                return (
                  <li key={s.title}>
                    <button
                      type="button"
                      onClick={() => loadTrack(i)}
                      aria-current={current ? "true" : undefined}
                      className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-white/10 ${current ? "bg-white/5" : ""}`}
                    >
                      <span className="flex w-5 shrink-0 justify-center text-xs tabular-nums text-white/50">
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

          <p className="border-t border-white/10 px-4 py-2 text-center text-[11px] text-white/45">
            Log in to Spotify in this browser for full songs. Otherwise you'll hear 30-second
            previews.
          </p>
        </div>
      )}
    </Ctx.Provider>
  );
}
