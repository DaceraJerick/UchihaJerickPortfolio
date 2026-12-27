import * as React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/projects", label: "Projects" },
  { to: "/stack", label: "Stack" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact" },
] as const;

export const HEADER_HEIGHT = 72;

const SCROLL_THRESHOLD = 40;
const LOGO_RING_RADIUS = 17;
const LOGO_RING_CIRCUMFERENCE = 2 * Math.PI * LOGO_RING_RADIUS;

export function Header() {
  const [open, setOpen] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  React.useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > SCROLL_THRESHOLD);

      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, y / maxScroll)));
    };

    update();
    const raf = requestAnimationFrame(update);

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    resizeObserver?.observe(document.documentElement);
    if (document.body) resizeObserver?.observe(document.body);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      resizeObserver?.disconnect();
    };
  }, [pathname]);

  const strokeDashoffset = LOGO_RING_CIRCUMFERENCE * (1 - progress);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-[#FF6A2C] transition-transform duration-75 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <header
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center transition-[padding] duration-300 ease-out motion-reduce:transition-none",
          scrolled ? "px-3 pt-3 sm:px-6" : "px-0 pt-0",
        )}
      >
        <div
          className={cn(
            "pointer-events-auto flex w-full items-center justify-between gap-2 border transition-[max-width,border-radius,background-color,border-color,box-shadow,padding,color] duration-300 ease-out motion-reduce:transition-none lg:grid lg:grid-cols-[auto_1fr_auto] lg:gap-3",
            scrolled
              ? "max-w-[1080px] rounded-full border-white/12 bg-[#181512]/90 px-3 py-2 text-[#F5F1EA] shadow-[0_14px_40px_-14px_rgba(0,0,0,0.65)] backdrop-blur-md sm:px-4"
              : "max-w-full rounded-none border-transparent bg-transparent px-3 py-3.5 text-foreground shadow-none sm:px-8 sm:py-4",
          )}
        >
          {/* Left: Logo + scroll progress ring when scrolled */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2.5 justify-self-start pl-0.5"
          >
            <span className="relative flex h-9 w-9 items-center justify-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 38 38"
                className={cn(
                  "pointer-events-none absolute inset-0 h-full w-full -rotate-90 transition-opacity duration-300 motion-reduce:transition-none",
                  scrolled ? "opacity-100" : "opacity-0",
                )}
              >
                <circle
                  cx="19"
                  cy="19"
                  r={LOGO_RING_RADIUS}
                  fill="none"
                  stroke="rgba(255, 106, 44, 0.22)"
                  strokeWidth="2"
                />
                <circle
                  cx="19"
                  cy="19"
                  r={LOGO_RING_RADIUS}
                  fill="none"
                  stroke="#FF6A2C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={LOGO_RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-colors",
                  scrolled
                    ? "border-white/15 bg-[#FF6A2C]/15 text-[#FF6A2C] group-hover:bg-[#FF6A2C]/25"
                    : "border-primary/45 bg-primary/10 text-primary group-hover:bg-primary/20",
                )}
              >
                J
              </span>
            </span>
            <span
              className={cn(
                "text-sm font-semibold tracking-tight",
                scrolled ? "text-[#F5F1EA]" : "text-foreground",
              )}
            >
              Jerick<span className={scrolled ? "text-[#FF6A2C]" : "text-primary"}>.dev</span>
            </span>
          </Link>

          {/* Center: Navigation links */}
          <nav
            aria-label="Main"
            className="hidden items-center justify-center gap-5 justify-self-center lg:flex"
          >
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.to === "/" }}
                className={cn(
                  "group relative py-1.5 text-[12px] font-medium tracking-wide transition-colors duration-200",
                  scrolled
                    ? "text-[#A89F94] hover:text-[#F5F1EA] data-[status=active]:text-[#F5F1EA]"
                    : "text-muted-foreground hover:text-foreground data-[status=active]:text-foreground",
                )}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[1px] h-[2px] origin-left scale-x-0 rounded-full bg-[#FF6A2C] transition-transform duration-200 group-hover:scale-x-50 group-data-[status=active]:scale-x-100 motion-reduce:transition-none"
                />
              </Link>
            ))}
          </nav>

          {/* Right: Location, ThemeToggle, CTA, Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2 justify-self-end">
            <div
              className={cn(
                "hidden items-center gap-1.5 pr-1 font-mono text-[10.5px] uppercase tracking-[0.14em] xl:flex",
                scrolled ? "text-[#A89F94]" : "text-muted-foreground",
              )}
            >
              <MapPin className={cn("h-3 w-3", scrolled ? "text-[#FF6A2C]" : "text-primary")} />
              <span>CANTILAN, PH</span>
            </div>

            <ThemeToggle
              className={
                scrolled
                  ? undefined
                  : "border-border bg-card/70 text-foreground hover:border-primary/50 hover:text-primary"
              }
            />

            <Link
              to="/contact"
              className={cn(
                "hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:inline-flex",
                scrolled
                  ? "bg-[#FAF8F2] text-[#12100E] hover:bg-white"
                  : "bg-foreground text-background hover:opacity-90",
              )}
            >
              <span>Get in touch</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FF6A2C]" />
            </Link>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border lg:hidden",
                    scrolled
                      ? "border-white/15 bg-white/5 text-[#F5F1EA]"
                      : "border-border bg-card/70 text-foreground",
                  )}
                >
                  <Menu className="h-4 w-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-[86vw] max-w-[360px] flex-col gap-0 p-0">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
                <div className="mt-6 flex items-center gap-1.5 px-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  <MapPin className="h-3 w-3 text-primary" />
                  <span>CANTILAN, PH</span>
                </div>
                <nav aria-label="Mobile" className="mt-6 flex flex-col border-t border-border">
                  {navLinks.map((link, i) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      activeOptions={{ exact: link.to === "/" }}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline gap-4 border-b border-border px-6 py-4 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-2xl font-semibold tracking-tight">
                        {link.label}
                      </span>
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto p-6">
                  <Link
                    to="/contact"
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground",
                    )}
                  >
                    <span>Get in touch</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
