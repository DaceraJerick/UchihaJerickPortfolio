export interface BlogItem {
  /** Filename inside public/blog/ (e.g. "capstone-demo.jpg" or "capstone-day.mp4") */
  file: string;
  /** Media type; defaults to "photo" */
  kind?: "photo" | "video";
  /** Poster filename inside public/blog/ when kind === "video" */
  poster?: string;
  /** Short Instrument Serif italic caption shown below the polaroid */
  caption: string;
  /** Short uppercase JetBrains Mono label shown under the caption */
  label: string;
  /** Accessible alt text / aria-label describing the media */
  alt: string;
  /** Optional pin color override; defaults to rotating orange, lime, black */
  pin?: "orange" | "lime" | "black";
}

export type BlogPhoto = BlogItem;

export const blogPhotos: readonly BlogItem[] = [
  {
    file: "05-capstone-defended.jpg",
    caption: "Capstone defended",
    label: "MYSOCORRO",
    alt: "Four students posing with a laptop that says Capstone Defended",
  },
  {
    file: "06-certificates.jpg",
    caption: "Paper in hand",
    label: "THE TEAM",
    alt: "Four students holding certificates in a school hallway",
  },
  {
    file: "02-hardbound-covers.jpg",
    caption: "Bound at last",
    label: "HARDBOUND",
    alt: "Two hardbound copies of the MySocorro manuscript",
  },
  {
    file: "01-two-copies.jpg",
    caption: "Manuscript and manual",
    label: "HARDBOUND",
    alt: "Jerick holding the hardbound manuscript and user manual",
  },
  {
    file: "03-campus-entrance.jpg",
    caption: "Made it",
    label: "NEMSU CANTILAN",
    alt: "Jerick holding the hardbound manuscript and user manual at a campus entrance",
  },
  {
    file: "04-with-copies.jpg",
    caption: "With our instructor",
    label: "NEMSU CANTILAN",
    alt: "Two students holding hardbound copies beside their instructor",
  },
  {
    file: "07-copies-up.jpg",
    caption: "One more shot",
    label: "MILESTONE",
    alt: "Two students and their instructor smiling, with hardbound copies held up",
  },
  {
    file: "capstone-day.mp4",
    kind: "video",
    poster: "capstone-day-poster.jpg",
    caption: "Capstone day",
    label: "VIDEO",
    alt: "Vertical 15-second clip from Capstone Day at NEMSU Cantilan",
  },
  {
    file: "capstone-day-1.jpg",
    caption: "At the gate",
    label: "NEMSU CANTILAN",
    alt: "Jerick holding two bound copies in front of the campus sign",
  },
  {
    file: "capstone-day-2.jpg",
    caption: "Front steps",
    label: "NEMSU CANTILAN",
    alt: "Jerick holding two bound copies outside a blue campus building",
  },
  {
    file: "capstone-day-3.jpg",
    caption: "All smiles",
    label: "NEMSU CANTILAN",
    alt: "Jerick smiling and raising two bound copies at the campus sign",
  },
  {
    file: "capstone-day-4.jpg",
    caption: "Final print",
    label: "NEMSU CANTILAN",
    alt: "Jerick looking down at the two bound copies he is holding",
  },
  {
    file: "capstone-day-5.jpg",
    caption: "We did it",
    label: "NEMSU CANTILAN",
    alt: "Jerick cheering with a bound copy raised high",
  },
  {
    file: "capstone-day-6.jpg",
    caption: "Hands up",
    label: "NEMSU CANTILAN",
    alt: "Jerick holding both copies up at the campus sign",
  },
];

export function getBlogPhotoUrl(file: string): string {
  const base = import.meta.env.BASE_URL.endsWith("/")
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}blog/${file.replace(/^\/+/, "")}`;
}
