import * as React from "react";
import { useRouterState } from "@tanstack/react-router";
import { Cat } from "lucide-react";

import idleSheetSrc from "../../Catimages/catcursor-tuxedo-idle-sheet.png";
import leftPawSheetSrc from "../../Catimages/catcursor-tuxedo-left_paw-sheet.png";
import lieDownSheetSrc from "../../Catimages/catcursor-tuxedo-lie_down-sheet.png";
import rightPawSheetSrc from "../../Catimages/catcursor-tuxedo-right_paw-sheet.png";
import runSheetSrc from "../../Catimages/catcursor-tuxedo-run-sheet.png";
import sleepSheetSrc from "../../Catimages/catcursor-tuxedo-sleep-sheet.png";
import walkSheetSrc from "../../Catimages/catcursor-tuxedo-walk-sheet.png";

/* ---------- Tunable constants ---------- */
export const CAT_SIZE = 96;
export const BALL_SIZE = 44;

export const SPEED = {
  run: 6.4,
  stalk: 2.2,
  easing: 0.14,
} as const;

export const FPS = {
  idle: 12,
  run: 16,
  stalk: 12,
  right_paw: 16,
  left_paw: 16,
  lie_down: 14,
  sleep: 12,
  wake: 14,
} as const;

export const DIST_RUN_THRESHOLD = 200;
export const DIST_STALK_THRESHOLD = 120;
export const DIST_STOP_THRESHOLD = 28;
export const SLEEP_DELAY_MS = 8000;

const STORAGE_KEY = "cat-cursor-enabled";

type CatState = "idle" | "run" | "stalk" | "right_paw" | "left_paw" | "lie_down" | "sleep" | "wake";

interface SpriteSpec {
  file: string;
  src: string;
  frames: number;
  frameWidth: number;
  frameHeight: number;
}

const SPRITE_SPECS: Record<Exclude<CatState, "wake">, SpriteSpec> = {
  idle: {
    file: "catcursor-tuxedo-idle-sheet.png",
    src: idleSheetSrc,
    frames: 32,
    frameWidth: 192,
    frameHeight: 192,
  },
  run: {
    file: "catcursor-tuxedo-run-sheet.png",
    src: runSheetSrc,
    frames: 16,
    frameWidth: 192,
    frameHeight: 192,
  },
  stalk: {
    file: "catcursor-tuxedo-walk-sheet.png",
    src: walkSheetSrc,
    frames: 16,
    frameWidth: 192,
    frameHeight: 192,
  },
  right_paw: {
    file: "catcursor-tuxedo-right_paw-sheet.png",
    src: rightPawSheetSrc,
    frames: 14,
    frameWidth: 192,
    frameHeight: 192,
  },
  left_paw: {
    file: "catcursor-tuxedo-left_paw-sheet.png",
    src: leftPawSheetSrc,
    frames: 14,
    frameWidth: 192,
    frameHeight: 192,
  },
  lie_down: {
    file: "catcursor-tuxedo-lie_down-sheet.png",
    src: lieDownSheetSrc,
    frames: 16,
    frameWidth: 192,
    frameHeight: 192,
  },
  sleep: {
    file: "catcursor-tuxedo-sleep-sheet.png",
    src: sleepSheetSrc,
    frames: 24,
    frameWidth: 192,
    frameHeight: 192,
  },
};

function readStoredEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "false") return false;
    if (raw === "true") return true;
  } catch {
    /* ignore storage errors */
  }
  return true;
}

function saveStoredEnabled(value: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    /* ignore storage errors */
  }
}

function YarnBallSvg() {
  return (
    <svg
      width={BALL_SIZE}
      height={BALL_SIZE}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
    >
      <circle cx="22" cy="22" r="20" fill="#FF6A2C" stroke="#191613" strokeWidth="2" />
      <path
        d="M6 16 C14 10, 30 10, 38 16"
        stroke="#FAF8F2"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M5 25 C15 19, 29 25, 39 20"
        stroke="#191613"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M10 34 C18 24, 28 28, 34 34"
        stroke="#FAF8F2"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M14 5 C20 16, 18 29, 13 39"
        stroke="#191613"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M27 4 C23 16, 26 28, 31 39"
        stroke="#FAF8F2"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function CatAndYarn() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/";

  const [finePointer, setFinePointer] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [enabled, setEnabled] = React.useState(true);
  const [spritesReady, setSpritesReady] = React.useState(false);
  const [activeState, setActiveState] = React.useState<CatState>("idle");

  const catElRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const ballElRef = React.useRef<HTMLDivElement>(null);
  const loadedImagesRef = React.useRef<
    Partial<Record<Exclude<CatState, "wake">, HTMLImageElement>>
  >({});

  React.useEffect(() => {
    const pointerQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setFinePointer(pointerQuery.matches);
      setReducedMotion(motionQuery.matches);
      setEnabled(readStoredEnabled());
    };

    sync();
    pointerQuery.addEventListener("change", sync);
    motionQuery.addEventListener("change", sync);

    return () => {
      pointerQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", sync);
    };
  }, []);

  // Preload all sprite sheets before starting animation
  React.useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(SPRITE_SPECS) as [Exclude<CatState, "wake">, SpriteSpec][];

    Promise.all(
      entries.map(
        ([key, spec]) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              loadedImagesRef.current[key] = img;
              resolve();
            };
            img.onerror = () => {
              console.error(`Failed to load cat sprite sheet: ./Catimages/${spec.file}`);
              resolve();
            };
            img.src = spec.src;
          }),
      ),
    ).then(() => {
      if (!cancelled) {
        setSpritesReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleEnabled = () => {
    setEnabled((prev) => {
      const next = !prev;
      saveStoredEnabled(next);
      return next;
    });
  };

  const showCat = finePointer && enabled && spritesReady;
  const showBall = isHome && enabled && !reducedMotion;

  React.useEffect(() => {
    if (!showCat && !showBall) return;

    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;

    let mouseX = vw() * 0.5;
    let mouseY = vh() * 0.5;
    let prevMouseX = mouseX;
    let prevMouseY = mouseY;
    let lastPointerMoveAt = performance.now();
    let pointerActive = false;

    let catX = vw() * 0.25;
    let catY = vh() * 0.72;
    let catFlip = false;

    let state: CatState = "idle";
    let frameIndex = 0;
    let lastFrameAt = performance.now();
    let pawTurn: "right_paw" | "left_paw" = "right_paw";

    let ballX = Math.max(24, vw() - 120);
    let ballY = Math.max(96, vh() - 140);
    let ballVx = 0;
    let ballVy = 0;
    let ballAngle = 0;
    let draggingBall = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let lastDragTime = 0;

    let rafId = 0;

    const setState = (next: CatState) => {
      if (state === next) return;
      state = next;
      frameIndex = next === "wake" ? SPRITE_SPECS.lie_down.frames - 1 : 0;
      lastFrameAt = performance.now();
      setActiveState(next);
    };

    const drawSpriteFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas || !showCat) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const sheetKey: Exclude<CatState, "wake"> = state === "wake" ? "lie_down" : state;
      const spec = SPRITE_SPECS[sheetKey];
      const img = loadedImagesRef.current[sheetKey];
      if (!img) return;

      const sx = (frameIndex % spec.frames) * spec.frameWidth;
      ctx.clearRect(0, 0, CAT_SIZE, CAT_SIZE);
      ctx.drawImage(img, sx, 0, spec.frameWidth, spec.frameHeight, 0, 0, CAT_SIZE, CAT_SIZE);
    };

    const syncDom = () => {
      if (catElRef.current && showCat) {
        catElRef.current.style.transform = `translate3d(${catX - CAT_SIZE / 2}px, ${
          catY - CAT_SIZE / 2
        }px, 0) scaleX(${catFlip ? -1 : 1})`;
      }
      if (ballElRef.current && showBall) {
        ballElRef.current.style.transform = `translate3d(${ballX}px, ${ballY}px, 0) rotate(${ballAngle}deg)`;
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      // 1. Yarn ball physics
      if (showBall && !draggingBall) {
        const speed = Math.hypot(ballVx, ballVy);
        if (speed > 0.08) {
          ballX += ballVx;
          ballY += ballVy;
          ballVx *= 0.985;
          ballVy *= 0.985;
          ballAngle += ballVx * 1.4 + speed * 0.45;

          const maxX = Math.max(0, vw() - BALL_SIZE);
          const maxY = Math.max(0, vh() - BALL_SIZE);

          if (ballX <= 0) {
            ballX = 0;
            ballVx = Math.abs(ballVx) * 0.78;
          } else if (ballX >= maxX) {
            ballX = maxX;
            ballVx = -Math.abs(ballVx) * 0.78;
          }

          if (ballY <= 0) {
            ballY = 0;
            ballVy = Math.abs(ballVy) * 0.78;
          } else if (ballY >= maxY) {
            ballY = maxY;
            ballVy = -Math.abs(ballVy) * 0.78;
          }
        } else {
          ballVx = 0;
          ballVy = 0;
        }
      }

      // 2. Cat state machine & movement
      if (showCat) {
        if (reducedMotion) {
          // Accessibility: idle loop only, no following or sleeping
          setState("idle");
        } else {
          const ballMoving = showBall && (Math.hypot(ballVx, ballVy) > 0.35 || draggingBall);
          const targetX = ballMoving ? ballX + BALL_SIZE / 2 : mouseX;
          const targetY = ballMoving ? ballY + BALL_SIZE / 2 : mouseY;
          const dx = targetX - catX;
          const dy = targetY - catY;
          const dist = Math.hypot(dx, dy);
          const pointerStill = now - lastPointerMoveAt > 180;

          if (
            state === "right_paw" ||
            state === "left_paw" ||
            state === "lie_down" ||
            state === "wake"
          ) {
            // One-shot animations advance to completion
          } else if (state === "sleep") {
            // Stay asleep until pointer moves or ball moves
          } else if (!pointerActive && !ballMoving && now - lastPointerMoveAt >= SLEEP_DELAY_MS) {
            setState("lie_down");
          } else if (pointerActive && !ballMoving && now - lastPointerMoveAt >= SLEEP_DELAY_MS) {
            setState("lie_down");
          } else if (dist > DIST_STOP_THRESHOLD && (pointerActive || ballMoving)) {
            if (dist > DIST_RUN_THRESHOLD) {
              setState("run");
            } else if (dist <= DIST_STALK_THRESHOLD && pointerStill && !ballMoving) {
              setState("stalk");
            } else if (state === "idle") {
              setState(dist <= DIST_STALK_THRESHOLD ? "stalk" : "run");
            }

            const maxSpeed = state === "stalk" ? SPEED.stalk : SPEED.run;
            const step = Math.min(maxSpeed, dist * SPEED.easing);
            const vx = (dx / dist) * step;
            const vy = (dy / dist) * step;
            catX += vx;
            catY += vy;

            if (Math.abs(vx) > 0.15) {
              catFlip = vx < 0;
            }

            // Nudge yarn ball on contact
            if (showBall && !draggingBall) {
              const bx = ballX + BALL_SIZE / 2;
              const by = ballY + BALL_SIZE / 2;
              const bDist = Math.hypot(bx - catX, by - catY);
              if (bDist < (CAT_SIZE + BALL_SIZE) * 0.36 && Math.hypot(ballVx, ballVy) < 5) {
                const angle = Math.atan2(by - catY, bx - catX);
                ballVx += Math.cos(angle) * 2.4;
                ballVy += Math.sin(angle) * 2.4;
              }
            }
          } else {
            setState("idle");
          }
        }

        // Advance sprite frame according to per-state FPS
        const fps = FPS[state];
        const frameDuration = 1000 / fps;
        if (now - lastFrameAt >= frameDuration) {
          lastFrameAt = now;
          const sheetKey: Exclude<CatState, "wake"> = state === "wake" ? "lie_down" : state;
          const totalFrames = SPRITE_SPECS[sheetKey].frames;

          if (state === "wake") {
            if (frameIndex > 0) {
              frameIndex -= 1;
            } else {
              setState("idle");
            }
          } else if (state === "lie_down") {
            if (frameIndex + 1 < totalFrames) {
              frameIndex += 1;
            } else {
              setState("sleep");
            }
          } else if (state === "right_paw" || state === "left_paw") {
            if (frameIndex + 1 < totalFrames) {
              frameIndex += 1;
            } else {
              setState("idle");
            }
          } else {
            frameIndex = (frameIndex + 1) % totalFrames;
          }
        }

        drawSpriteFrame();
      }

      syncDom();
      rafId = requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      const mx = e.clientX;
      const my = e.clientY;
      const mvx = mx - prevMouseX;
      const mvy = my - prevMouseY;
      prevMouseX = mx;
      prevMouseY = my;
      mouseX = mx;
      mouseY = my;
      pointerActive = true;
      lastPointerMoveAt = performance.now();

      if (!reducedMotion && (state === "sleep" || state === "lie_down")) {
        setState("wake");
      }

      if (showBall && !draggingBall) {
        const bx = ballX + BALL_SIZE / 2;
        const by = ballY + BALL_SIZE / 2;
        if (Math.hypot(mx - bx, my - by) < BALL_SIZE * 0.72) {
          ballVx += Math.max(-14, Math.min(14, mvx * 0.55));
          ballVy += Math.max(-14, Math.min(14, mvy * 0.55));
        }
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!showCat || reducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-cat-toggle]")) return;

      lastPointerMoveAt = performance.now();
      catFlip = e.clientX < catX;
      const nextPaw = pawTurn;
      pawTurn = pawTurn === "right_paw" ? "left_paw" : "right_paw";
      setState(nextPaw);
    };

    const onBallPointerDown = (e: PointerEvent) => {
      if (!showBall) return;
      e.stopPropagation();
      const el = ballElRef.current;
      if (!el) return;
      el.setPointerCapture(e.pointerId);
      draggingBall = true;
      dragOffsetX = e.clientX - ballX;
      dragOffsetY = e.clientY - ballY;
      ballVx = 0;
      ballVy = 0;
      lastDragTime = performance.now();
      lastPointerMoveAt = lastDragTime;
    };

    const onBallPointerMove = (e: PointerEvent) => {
      if (!draggingBall) return;
      const now = performance.now();
      const dt = Math.max(8, now - lastDragTime);
      const nextX = Math.min(Math.max(0, vw() - BALL_SIZE), Math.max(0, e.clientX - dragOffsetX));
      const nextY = Math.min(Math.max(0, vh() - BALL_SIZE), Math.max(0, e.clientY - dragOffsetY));

      ballVx = ((nextX - ballX) / dt) * 16;
      ballVy = ((nextY - ballY) / dt) * 16;
      ballX = nextX;
      ballY = nextY;
      ballAngle += ballVx * 1.4;
      lastDragTime = now;
      syncDom();
    };

    const onBallPointerUp = (e: PointerEvent) => {
      if (!draggingBall) return;
      draggingBall = false;
      const el = ballElRef.current;
      if (el?.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
      ballVx = Math.max(-22, Math.min(22, ballVx));
      ballVy = Math.max(-22, Math.min(22, ballVy));
    };

    const onResize = () => {
      ballX = Math.min(ballX, Math.max(0, vw() - BALL_SIZE));
      ballY = Math.min(ballY, Math.max(0, vh() - BALL_SIZE));
      catX = Math.min(catX, vw());
      catY = Math.min(catY, vh());
      syncDom();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rafId === 0) {
        lastFrameAt = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    drawSpriteFrame();
    syncDom();
    rafId = requestAnimationFrame(tick);

    if (showCat) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("mousedown", onMouseDown, { passive: true });
    } else if (showBall) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
    }

    const ballEl = ballElRef.current;
    if (showBall && ballEl) {
      ballEl.addEventListener("pointerdown", onBallPointerDown);
      window.addEventListener("pointermove", onBallPointerMove, { passive: true });
      window.addEventListener("pointerup", onBallPointerUp);
      window.addEventListener("pointercancel", onBallPointerUp);
    }

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      if (ballEl) ballEl.removeEventListener("pointerdown", onBallPointerDown);
      window.removeEventListener("pointermove", onBallPointerMove);
      window.removeEventListener("pointerup", onBallPointerUp);
      window.removeEventListener("pointercancel", onBallPointerUp);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [showCat, showBall, reducedMotion]);

  const showToggle = finePointer;

  return (
    <>
      {(showCat || showBall) && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {showBall && (
            <div
              ref={ballElRef}
              role="img"
              aria-label="Playable yarn ball"
              className="pointer-events-auto absolute left-0 top-0 h-[44px] w-[44px] cursor-grab touch-none select-none active:cursor-grabbing"
            >
              <YarnBallSvg />
            </div>
          )}

          {showCat && (
            <div
              ref={catElRef}
              data-cat-state={activeState}
              style={{ width: CAT_SIZE, height: CAT_SIZE }}
              className="pointer-events-none absolute left-0 top-0 select-none will-change-transform"
            >
              <canvas
                ref={canvasRef}
                width={CAT_SIZE}
                height={CAT_SIZE}
                className="block h-full w-full"
              />
            </div>
          )}
        </div>
      )}

      {showToggle && (
        <button
          type="button"
          data-cat-toggle="true"
          onClick={toggleEnabled}
          aria-pressed={enabled}
          aria-label={enabled ? "Turn cat off" : "Turn cat on"}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/85 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground shadow-md backdrop-blur-md transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Cat className="h-3.5 w-3.5 text-primary" />
          <span>Cat {enabled ? "on" : "off"}</span>
        </button>
      )}
    </>
  );
}
