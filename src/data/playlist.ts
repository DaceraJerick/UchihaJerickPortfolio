/**
 * Songs for the hidden music player (click the spinning disc on the home page).
 * Songs play through YouTube's embedded player, so no audio files are hosted here.
 * Each song lists YouTube video ids in order of preference: if an upload doesn't allow
 * embedding or is removed, the player falls back to the next id.
 */
export interface Song {
  title: string;
  artist: string;
  videoIds: readonly string[];
}

export const playlist: readonly Song[] = [
  {
    title: "Chasing Cars",
    artist: "Snow Patrol",
    videoIds: ["XaKr98ktoxU", "KKKG0nj0kno"],
  },
  {
    title: "Multo",
    artist: "Cup of Joe",
    videoIds: ["RXabVesoG4M", "yNFn6pJHmlo", "ZqS2nAhs6a8"],
  },
  {
    title: "Merry Christmas, Please Don't Call",
    artist: "Bleachers",
    videoIds: ["QbGt9Tt9BjM", "aMqOtlVwQYM", "wfGy3K8uIrc"],
  },
  {
    title: "Merry Christmas, I Miss You",
    artist: "Alex Crichton",
    videoIds: ["GGhqJGRXNGE", "OnEjJAyqibo", "FTz0b_U2HQs"],
  },
  {
    title: "If You Could See Me Now",
    artist: "The Script",
    videoIds: ["ViGWrGc9VTk"],
  },
];
