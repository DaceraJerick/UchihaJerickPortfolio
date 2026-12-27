import { Award } from "lucide-react";
import { siClaude } from "simple-icons";

import { certifications } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const CARD_TILTS = [
  "-rotate-[1.2deg]",
  "rotate-[1deg]",
  "rotate-[0.8deg]",
  "-rotate-[0.9deg]",
  "-rotate-[1.1deg]",
  "rotate-[1.2deg]",
  "-rotate-[0.6deg]",
] as const;

function IssuerIcon({ issuer }: { issuer: string }) {
  if (issuer.toLowerCase().includes("claude")) {
    return (
      <svg
        role="img"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        style={{ color: `#${siClaude.hex}` }}
        className="h-4 w-4"
      >
        <path d={siClaude.path} />
      </svg>
    );
  }

  return <Award aria-hidden="true" className="h-4 w-4 text-primary" />;
}

export function CertificationCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {certifications.map((cert, index) => (
        <article
          key={cert.code}
          className={cn(
            "group flex min-w-0 flex-col justify-between rounded-xl border border-border bg-card p-4 shadow-sm transition-all duration-200 hover:rotate-0 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_14px_30px_-12px_var(--accent-glow)] motion-reduce:rotate-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
            CARD_TILTS[index % CARD_TILTS.length],
          )}
        >
          <div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background/70">
              <IssuerIcon issuer={cert.issuer} />
            </div>
            <h3 className="mt-3 text-sm font-bold leading-snug text-foreground">{cert.title}</h3>
            <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {cert.issuer}
            </p>
          </div>

          <div className="mt-4 pt-2">
            <a
              href={cert.url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Verify ${cert.title} on ${cert.issuer}`}
              className="inline-flex items-center font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              ( VERIFY )
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
