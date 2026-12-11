import { PlayCircle } from "lucide-react";

import type { Project } from "@/data/portfolio";

function videoUrl(file: string) {
  return `${import.meta.env.BASE_URL}projects/videos/${file}`;
}

/**
 * The project's demo videos. Portrait recordings play in a phone-shaped frame; widescreen
 * ones (like the edited MySocorro demos, which include their own mockups) play full width.
 * Videos only download when played.
 */
export function DemoVideos({ project }: { project: Project }) {
  const videos = project.videos ?? [];
  if (!videos.length) return null;

  return (
    <section id="demo" className="scroll-mt-24 border-t border-border py-10 sm:py-14">
      <div className="mb-2 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary">
        <PlayCircle className="h-4 w-4" /> Watch the demo
      </div>
      <p className="mb-8 max-w-[640px] text-[15px] leading-relaxed text-muted-foreground">
        See {project.title} in action. Press play on {videos.length > 1 ? "either" : "the"} video.
      </p>

      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        {videos.map((v) =>
          v.orientation === "portrait" ? (
            <figure key={v.file} className="mx-auto w-full max-w-[320px]">
              <div className="overflow-hidden rounded-[2rem] border-[6px] border-secondary bg-black shadow-[0_30px_60px_-30px_var(--cyan-glow)]">
                <video
                  className="aspect-[9/20] w-full bg-black object-contain"
                  src={videoUrl(v.file)}
                  poster={videoUrl(v.poster)}
                  controls
                  playsInline
                  preload="none"
                >
                  Your browser can't play this video.
                </video>
              </div>
              <figcaption className="mt-3 text-center text-sm font-semibold">{v.title}</figcaption>
            </figure>
          ) : (
            <figure key={v.file} className="min-w-0">
              <div className="overflow-hidden rounded-xl border border-border bg-black shadow-[0_30px_60px_-30px_var(--cyan-glow)]">
                <video
                  className="aspect-video w-full bg-black object-contain"
                  src={videoUrl(v.file)}
                  poster={videoUrl(v.poster)}
                  controls
                  playsInline
                  preload="none"
                >
                  Your browser can't play this video.
                </video>
              </div>
              <figcaption className="mt-3 text-center text-sm font-semibold">{v.title}</figcaption>
            </figure>
          ),
        )}
      </div>
    </section>
  );
}
