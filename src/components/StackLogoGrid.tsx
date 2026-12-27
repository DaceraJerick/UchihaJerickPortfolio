import {
  siAnthropic,
  siClaude,
  siCursor,
  siDiscord,
  siElectron,
  siEslint,
  siExpo,
  siExpress,
  siFastapi,
  siFirebase,
  siGit,
  siGithub,
  siGitlab,
  siJavascript,
  siLaravel,
  siMongodb,
  siMysql,
  siN8n,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPrettier,
  siPycharm,
  siReact,
  siStrapi,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVite,
  siVuedotjs,
  siWebflow,
  siWebpack,
  siWordpress,
  type SimpleIcon,
} from "simple-icons";
import {
  Blocks,
  BotMessageSquare,
  BrainCircuit,
  CloudCog,
  Code2,
  Cpu,
  GitMerge,
  KeyRound,
  LayoutGrid,
  Rocket,
  ShieldCheck,
  Terminal,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const SIMPLE_ICON_MAP: Record<string, SimpleIcon> = {
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  React: siReact,
  "Next.js": siNextdotjs,
  "Vue.js": siVuedotjs,
  "Tailwind CSS": siTailwindcss,
  Vite: siVite,
  "React Native": siReact,
  Expo: siExpo,
  "Node.js": siNodedotjs,
  Supabase: siSupabase,
  PostgreSQL: siPostgresql,
  Firebase: siFirebase,
  MySQL: siMysql,
  "Express.js": siExpress,
  PHP: siPhp,
  Electron: siElectron,
  NestJS: siNestjs,
  FastAPI: siFastapi,
  Laravel: siLaravel,
  MongoDB: siMongodb,
  WordPress: siWordpress,
  Strapi: siStrapi,
  Webflow: siWebflow,
  n8n: siN8n,
  Anthropic: siAnthropic,
  Claude: siClaude,
  Git: siGit,
  GitHub: siGithub,
  GitLab: siGitlab,
  PyCharm: siPycharm,
  Discord: siDiscord,
  Cursor: siCursor,
  ESLint: siEslint,
  Prettier: siPrettier,
  Webpack: siWebpack,
};

const DARK_MONO_SLUGS = new Set([
  "nextdotjs",
  "expo",
  "express",
  "anthropic",
  "github",
  "pycharm",
  "cursor",
]);

const LIGHT_COLOR_SLUGS = new Set(["javascript", "prettier", "webpack", "react"]);

const LUCIDE_ICON_MAP: Record<string, { Icon: LucideIcon; colorClass: string }> = {
  "Edge Functions": { Icon: Zap, colorClass: "text-[#3FCF8E]" },
  "Row Level Security": { Icon: ShieldCheck, colorClass: "text-[#3ECF8E]" },
  OAuth: { Icon: KeyRound, colorClass: "text-[#EB5424]" },
  "AWS Lambda": { Icon: CloudCog, colorClass: "text-[#FF9900]" },
  Bubble: { Icon: Blocks, colorClass: "text-[#1746EC]" },
  "Microsoft Power Platform": { Icon: LayoutGrid, colorClass: "text-[#742774]" },
  OpenAI: { Icon: Cpu, colorClass: "text-[#10A37F]" },
  "Groq (LLM API)": { Icon: BrainCircuit, colorClass: "text-[#F55036]" },
  "AI chatbot integration": { Icon: BotMessageSquare, colorClass: "text-[#FF6A2C]" },
  "Antigravity IDE": { Icon: Rocket, colorClass: "text-[#FF6A2C]" },
  "Claude Code": { Icon: Terminal, colorClass: "text-[#D97757]" },
  Codex: { Icon: Terminal, colorClass: "text-[#10A37F]" },
  "VS Code": { Icon: Code2, colorClass: "text-[#007ACC]" },
  "CI/CD": { Icon: GitMerge, colorClass: "text-[#2088FF]" },
};

function StackIcon({ name }: { name: string }) {
  const si = SIMPLE_ICON_MAP[name];
  if (si) {
    const isDarkMono = DARK_MONO_SLUGS.has(si.slug);
    const isLightColor = LIGHT_COLOR_SLUGS.has(si.slug);

    return (
      <svg
        role="img"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        style={isDarkMono ? undefined : { color: `#${si.hex}` }}
        className={cn(
          "h-7 w-7 shrink-0 transition-transform duration-200 group-hover:scale-110",
          isDarkMono && "text-[#191613] dark:text-[#F5F1EA]",
          isLightColor && "drop-shadow-[0_1px_1px_rgba(25,22,19,0.28)] dark:drop-shadow-none",
        )}
      >
        <path d={si.path} />
      </svg>
    );
  }

  const lucideEntry = LUCIDE_ICON_MAP[name];
  const Icon = lucideEntry?.Icon ?? Code2;
  return (
    <Icon
      aria-hidden="true"
      className={cn(
        "h-7 w-7 shrink-0 transition-transform duration-200 group-hover:scale-110",
        lucideEntry?.colorClass ?? "text-primary",
      )}
    />
  );
}

interface StackLogoGridProps {
  category: string;
  items: readonly string[];
  flippedItems: ReadonlySet<string>;
  onToggleItem: (key: string) => void;
}

export function StackLogoGrid({ category, items, flippedItems, onToggleItem }: StackLogoGridProps) {
  const isSentenceCategory = category === "What I can do";

  return (
    <div className="rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/40 hover:shadow-[0_0_30px_-10px_var(--accent-glow)]">
      <h2 className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {category}
      </h2>

      {isSentenceCategory ? (
        <div className="space-y-2">
          {items.map((item) => (
            <p
              key={item}
              className="text-base font-medium leading-relaxed text-foreground sm:text-lg"
            >
              {item}
            </p>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {items.map((item) => {
            const key = `${category}::${item}`;
            const isFlipped = flippedItems.has(key);

            return (
              <button
                key={key}
                type="button"
                aria-label={item}
                aria-pressed={isFlipped}
                onClick={() => onToggleItem(key)}
                className={cn(
                  "flip-card group relative aspect-square min-h-[84px] w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isFlipped && "is-flipped",
                )}
              >
                <span className="flip-card-inner block h-full w-full">
                  <span className="flip-card-front flex items-center justify-center rounded-xl border border-border bg-background/60 p-3 transition-colors group-hover:border-primary/40 group-hover:bg-primary/5">
                    <StackIcon name={item} />
                  </span>
                  <span className="flip-card-back flex items-center justify-center rounded-xl border border-primary/60 bg-primary/12 p-2 text-center">
                    <span className="break-words text-[11px] font-semibold leading-snug text-foreground">
                      {item}
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
