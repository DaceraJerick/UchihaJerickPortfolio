/**
 * Songs for the hidden music player (click the spinning disc on the home page).
 * Songs play through Spotify's official embed: no ads and no audio files hosted here.
 * Visitors logged in to Spotify hear full songs; everyone else hears a 30-second preview.
 */
export interface Song {
  title: string;
  artist: string;
  /** Spotify URI: spotify:track:<id>, or spotify:album:<id> for a one-song single. */
  spotifyUri: string;
}

export const playlist: readonly Song[] = [
  {
    title: "Chasing Cars",
    artist: "Snow Patrol",
    spotifyUri: "spotify:track:5hnyJvgoWiQUYZttV4wXy6",
  },
  {
    title: "Multo",
    artist: "Cup of Joe",
    spotifyUri: "spotify:track:4cBm8rv2B5BJWU2pDaHVbF",
  },
  {
    title: "Merry Christmas, Please Don't Call",
    artist: "Bleachers",
    spotifyUri: "spotify:album:4ngrC1or0nXFHjHdRDldhW",
  },
  {
    title: "Merry Christmas, I Miss You",
    artist: "Alex Crichton",
    spotifyUri: "spotify:track:2GFrDW0pEXpjbNrKvFYI8k",
  },
  {
    title: "If You Could See Me Now",
    artist: "The Script",
    spotifyUri: "spotify:track:4VTL9bM6qaSTsYGVianqzr",
  },
];
