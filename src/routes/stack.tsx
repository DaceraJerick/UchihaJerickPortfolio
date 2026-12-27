import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";

import { FadeIn } from "@/components/FadeIn";
import { SectionHeading } from "@/components/SectionHeading";
import { StackLogoGrid } from "@/components/StackLogoGrid";
import { techStack } from "@/data/portfolio";

export const Route = createFileRoute("/stack")({
  head: () => ({
    meta: [
      { title: "Tech Stack — Dacera Jerick" },
      {
        name: "description",
        content:
          "The full tech stack Dacera Jerick uses to build web, mobile, and desktop apps: React, React Native, Expo, Supabase, and more.",
      },
      { property: "og:title", content: "Tech Stack — Dacera Jerick" },
      {
        property: "og:description",
        content: "Frontend, backend, AI, and developer tools I work with day-to-day.",
      },
    ],
  }),
  component: StackPage,
});

function StackPage() {
  const [flippedItems, setFlippedItems] = React.useState<Set<string>>(() => new Set());

  const handleToggleItem = (key: string) => {
    setFlippedItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="pt-[88px] sm:pt-[96px]">
        <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
          <FadeIn>
            <SectionHeading
              as="h1"
              eyebrow="Tech Stack"
              title="The tools"
              accent="I build with."
              lead="A categorized look at the languages, frameworks, and platforms I use to ship web, mobile, and desktop apps. Click, tap, or press Enter on any tile to flip it."
            />
          </FadeIn>

          <FadeIn delay={80} className="mt-12 grid gap-4 md:grid-cols-2">
            {techStack.map((group) => (
              <StackLogoGrid
                key={group.category}
                category={group.category}
                items={group.items}
                flippedItems={flippedItems}
                onToggleItem={handleToggleItem}
              />
            ))}
          </FadeIn>
        </section>
      </main>
    </div>
  );
}
