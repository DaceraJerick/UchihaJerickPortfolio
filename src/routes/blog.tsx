import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { RotateCcw, Move, Hand, Play, X } from "lucide-react";

import { FadeIn } from "@/components/FadeIn";
import { SectionHeading } from "@/components/SectionHeading";
import { useMusic } from "@/components/MusicPlayer";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { blogPhotos, getBlogPhotoUrl, type BlogItem } from "@/data/blog";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Dacera Jerick" },
      {
        name: "description",
        content:
          "A corkboard of moments, builds, and snapshots from Dacera Jerick's journey in Cantilan, Philippines.",
      },
      { property: "og:title", content: "Blog — Dacera Jerick" },
      {
        property: "og:description",
        content: "Draggable polaroid board of moments and snapshots.",
      },
    ],
  }),
  component: BlogPage,
});

const PIN_COLORS = ["orange", "lime", "black"] as const;

const PIN_STYLES: Record<(typeof PIN_COLORS)[number], string> = {
  orange: "bg-[#FF6A2C] shadow-[0_3px_6px_rgba(0,0,0,0.45),inset_0_2px_3px_rgba(255,255,255,0.45)]",
  lime: "bg-[#D4F53C] shadow-[0_3px_6px_rgba(0,0,0,0.45),inset_0_2px_3px_rgba(255,255,255,0.6)]",
  black: "bg-[#191613] shadow-[0_3px_6px_rgba(0,0,0,0.55),inset_0_2px_3px_rgba(255,255,255,0.22)]",
};

interface CardLayout {
  xPct: number;
  yPct: number;
  rotate: number;
  z: number;
}

function getInitialLayout(index: number, total: number): CardLayout {
  const cols = total <= 4 ? 2 : total <= 9 ? 3 : 4;
  const rows = Math.max(1, Math.ceil(total / cols));
  const col = index % cols;
  const row = Math.floor(index / cols);

  const seed = (index * 37 + 13) % 19;
  const jitterX = ((seed % 7) - 3) * 1.4;
  const jitterY = (((seed * 3) % 7) - 3) * 1.4;
  const rotate = ((index * 11 + 5) % 11) - 5;

  const xStep = 66 / Math.max(1, cols - 1 || 1);
  const yStep = 68 / Math.max(1, rows - 1 || 1);

  return {
    xPct: Math.min(72, Math.max(3, 5 + col * xStep * 0.85 + jitterX)),
    yPct: Math.min(74, Math.max(5, 6 + row * yStep * 0.85 + jitterY)),
    rotate,
    z: index + 1,
  };
}

function PushPin({ color }: { color: "orange" | "lime" | "black" }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-4 -translate-x-1/2 rounded-full border border-black/20 ${PIN_STYLES[color]}`}
    />
  );
}

function PolaroidModal({
  item,
  pinColor,
  onClose,
}: {
  item: BlogItem | null;
  pinColor: "orange" | "lime" | "black";
  onClose: () => void;
}) {
  const { pause: pauseMusic } = useMusic();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [scale, setScale] = React.useState(1);
  const [origin, setOrigin] = React.useState({ x: 50, y: 50 });
  const pinchRef = React.useRef<{ dist: number; startScale: number } | null>(null);

  React.useEffect(() => {
    setScale(1);
    setOrigin({ x: 50, y: 50 });
    const videoEl = videoRef.current;
    return () => {
      if (videoEl) {
        videoEl.pause();
        videoEl.currentTime = 0;
      }
    };
  }, [item]);

  const handleClose = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    onClose();
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), startScale: scale };

      const rect = e.currentTarget.getBoundingClientRect();
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      setOrigin({
        x: Math.min(100, Math.max(0, ((midX - rect.left) / rect.width) * 100)),
        y: Math.min(100, Math.max(0, ((midY - rect.top) / rect.height) * 100)),
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const nextDist = Math.hypot(dx, dy);
      const nextScale = Math.min(
        3,
        Math.max(1, pinchRef.current.startScale * (nextDist / pinchRef.current.dist)),
      );
      setScale(nextScale);
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  const handleDoubleClick = () => {
    setScale((prev) => (prev > 1.1 ? 1 : 1.8));
  };

  const isVideo = item?.kind === "video";

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && handleClose()}>
      <DialogPortal>
        <DialogOverlay className="bg-black/80 backdrop-blur-sm" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-auto max-w-[92vw] -translate-x-1/2 -translate-y-1/2 outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {item && (
            <div className="relative flex max-h-[85vh] flex-col items-center">
              <DialogPrimitive.Close
                aria-label={isVideo ? "Close video" : "Close photo"}
                className="absolute -right-2 -top-12 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#181512]/90 text-[#F5F1EA] shadow-lg transition-colors hover:border-[#FF6A2C] hover:text-[#FF6A2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A2C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#12100E] sm:-right-12 sm:top-0"
              >
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>

              <div className="relative flex max-h-[85vh] w-fit max-w-full rotate-[0.8deg] flex-col rounded-[4px] bg-[#FAF8F2] p-3 pb-5 text-[#191613] shadow-[0_32px_80px_rgba(0,0,0,0.75)] sm:p-4 sm:pb-6">
                <PushPin color={pinColor} />
                {isVideo ? (
                  <div className="relative overflow-hidden bg-black">
                    <video
                      ref={videoRef}
                      src={getBlogPhotoUrl(item.file)}
                      poster={item.poster ? getBlogPhotoUrl(item.poster) : undefined}
                      controls
                      playsInline
                      preload="none"
                      aria-label={item.alt}
                      onPlay={pauseMusic}
                      className="block h-auto max-h-[calc(85vh-112px)] w-auto max-w-[min(84vw,420px)] bg-black object-contain"
                    />
                  </div>
                ) : (
                  <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onDoubleClick={handleDoubleClick}
                    className="relative overflow-hidden touch-pinch-zoom"
                  >
                    <img
                      src={getBlogPhotoUrl(item.file)}
                      alt={item.alt}
                      draggable={false}
                      style={{
                        transform: `scale(${scale})`,
                        transformOrigin: `${origin.x}% ${origin.y}%`,
                      }}
                      className="block h-auto max-h-[calc(85vh-112px)] w-auto max-w-[min(84vw,680px)] select-none object-contain transition-transform duration-150 ease-out"
                    />
                  </div>
                )}
                <div className="mt-3 shrink-0 text-center sm:mt-4">
                  <DialogPrimitive.Title className="font-serif text-xl italic leading-snug text-[#191613] sm:text-2xl">
                    {item.caption}
                  </DialogPrimitive.Title>
                  <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#5C544B]">
                    {item.label}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

function BlogPage() {
  const total = blogPhotos.length;

  const [layouts, setLayouts] = React.useState<CardLayout[]>(() =>
    blogPhotos.map((_, i) => getInitialLayout(i, blogPhotos.length)),
  );
  const [movedIndices, setMovedIndices] = React.useState<Set<number>>(() => new Set());
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);

  const boardRef = React.useRef<HTMLDivElement>(null);
  const topZRef = React.useRef(total + 1);
  const dragRef = React.useRef<{
    index: number;
    startX: number;
    startY: number;
    origXPct: number;
    origYPct: number;
    hasMoved: boolean;
  } | null>(null);

  const resetBoard = () => {
    setLayouts(blogPhotos.map((_, i) => getInitialLayout(i, blogPhotos.length)));
    setMovedIndices(new Set());
    topZRef.current = blogPhotos.length + 1;
  };

  const handlePointerDown = (index: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const current = layouts[index];
    if (!current) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    topZRef.current += 1;
    const nextZ = topZRef.current;

    setLayouts((prev) => prev.map((item, i) => (i === index ? { ...item, z: nextZ } : item)));

    dragRef.current = {
      index,
      startX: e.clientX,
      startY: e.clientY,
      origXPct: current.xPct,
      origYPct: current.yPct,
      hasMoved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const board = boardRef.current;
    if (!drag || !board) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.hasMoved && Math.hypot(dx, dy) > 6) {
      drag.hasMoved = true;
      setMovedIndices((prev) => {
        if (prev.has(drag.index)) return prev;
        const next = new Set(prev);
        next.add(drag.index);
        return next;
      });
    }

    if (!drag.hasMoved) return;

    const rect = board.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nextXPct = Math.min(82, Math.max(-4, drag.origXPct + (dx / rect.width) * 100));
    const nextYPct = Math.min(82, Math.max(-2, drag.origYPct + (dy / rect.height) * 100));

    setLayouts((prev) =>
      prev.map((item, i) =>
        i === drag.index ? { ...item, xPct: nextXPct, yPct: nextYPct } : item,
      ),
    );
  };

  const handlePointerUp = (index: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag && !drag.hasMoved && drag.index === index) {
      setSelectedIndex(index);
    }
  };

  const selectedItem = selectedIndex !== null ? (blogPhotos[selectedIndex] ?? null) : null;
  const selectedPinColor =
    selectedItem?.pin ?? PIN_COLORS[(selectedIndex ?? 0) % PIN_COLORS.length];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="pt-[88px] sm:pt-[96px]">
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-16">
          <FadeIn>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                as="h1"
                eyebrow="Blog"
                title="Snapshots"
                accent="on the board."
                lead="Drag the polaroids around — click or tap any photo or clip to view it up close."
              />

              <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  <Move className="h-3.5 w-3.5 text-primary" />
                  <span>
                    <strong className="font-semibold tabular-nums text-foreground">
                      {movedIndices.size}
                    </strong>{" "}
                    / {total} moved
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetBoard}
                  disabled={movedIndices.size === 0}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset board</span>
                </button>
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={80} className="mt-8">
            <div
              ref={boardRef}
              className="grid-bg relative min-h-[620px] w-full overflow-hidden rounded-2xl border border-border bg-card/90 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] touch-pan-y sm:min-h-[760px]"
            >
              <div className="pointer-events-none absolute left-4 top-4 z-0 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span>JERICK.DEV · BOARD</span>
              </div>

              {blogPhotos.map((item, index) => {
                const layout = layouts[index] ?? getInitialLayout(index, total);
                const pinColor = item.pin ?? PIN_COLORS[index % PIN_COLORS.length];
                const isVideo = item.kind === "video";
                const thumbSrc = isVideo && item.poster ? item.poster : item.file;

                return (
                  <button
                    key={item.file}
                    type="button"
                    data-cursor="photo"
                    aria-label={`${item.caption} — ${item.alt}. Click to open, drag to move.`}
                    onPointerDown={(e) => handlePointerDown(index, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={(e) => handlePointerUp(index, e)}
                    onPointerCancel={(e) => handlePointerUp(index, e)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedIndex(index);
                      }
                    }}
                    style={{
                      left: `${layout.xPct}%`,
                      top: `${layout.yPct}%`,
                      transform: `rotate(${layout.rotate}deg)`,
                      zIndex: layout.z,
                    }}
                    className="group absolute w-[124px] select-none touch-none rounded-[3px] bg-[#FAF8F2] p-1.5 pb-3 text-left text-[#191613] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.6)] transition-shadow duration-200 hover:shadow-[0_22px_44px_-12px_rgba(0,0,0,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-[176px] sm:p-2.5 sm:pb-4"
                  >
                    <PushPin color={pinColor} />
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#12100E]/10">
                      <img
                        src={getBlogPhotoUrl(thumbSrc)}
                        alt={item.alt}
                        draggable={false}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      {isVideo && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#12100E]/85 text-[#FAF8F2] shadow-md ring-1 ring-white/25 sm:h-10 sm:w-10">
                            <Play className="ml-0.5 h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-center sm:mt-2">
                      <div className="truncate font-serif text-[13px] italic leading-tight text-[#191613] sm:text-[15.5px]">
                        {item.caption}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#5C544B] sm:text-[9.5px]">
                        {item.label}
                      </div>
                    </div>
                  </button>
                );
              })}

              <div className="pointer-events-none absolute bottom-3.5 right-4 z-0 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                <Hand className="h-3 w-3 text-primary" />
                <span>TAP TO OPEN · PINCH TO ZOOM</span>
              </div>
            </div>
          </FadeIn>
        </section>
      </main>

      <PolaroidModal
        item={selectedItem}
        pinColor={selectedPinColor}
        onClose={() => setSelectedIndex(null)}
      />
    </div>
  );
}
