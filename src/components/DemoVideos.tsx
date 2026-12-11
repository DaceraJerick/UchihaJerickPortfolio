import { PlayCircle } from "lucide-react";

import type { Project } from "@/data/portfolio";

function videoUrl(file: string) {
  return `${import.meta.env.BASE_URL}projects/videos/${file}`;
}

/**
 * The project's demo videos: a phone-shaped player for portrait recordings and a
 * widescreen player for landscape ones. Videos only download when played.
 */
export function DemoVideos({ project }: { project: Project }) {
  const videos = project.videos ?? [];
  if (!videos.length) return null;

  const portrait = videos.filter((v) => v.orientation === "portrait");
  const landscape = videos.filter((v) => v.orientation === "landscape");

  return (
    <section id="demo" className="scroll-mt-24 border-t border-border py-10 sm:py-14">
      <div className="mb-2 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-primary">
        <PlayCircle className="h-4 w-4" /> Watch the demo
      </div>
      <p className="mb-8 max-w-[640px] text-[15px] leading-relaxed text-muted-foreground">
        See {project.title} in action. Press play on either video.
      </p>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        {portrait.map((v) => (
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
        ))}

        {landscape.map((v) => (
          <figure key={v.file} className="min-w-0">
            <div className="overflow-hidden rounded-xl border border-border bg-black shadow-[0_30px_60px_-30px_var(--cyan-glow)]">
              {/* Window bar, so it reads as a desktop app */}
              <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#111418] px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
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
        ))}
      </div>
    </section>
  );
}
