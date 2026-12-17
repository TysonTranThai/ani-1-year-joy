import rawConfig from "../content/scrapbook-music.json";

export interface ScrapbookMusicLabels {
  eyebrow: string;
  play: string;
  pause: string;
  next: string;
  mute: string;
  unmute: string;
  volume: string;
  seek: string;
  videoOpen: string;
  videoClose: string;
  videoTitle: string;
  loading: string;
  blocked: string;
  unavailable: string;
  unavailableNote: string;
  mutedLabel: string;
  featuredBadge: string;
}

/**
 * One song in the shared romantic playlist. Each song starts at its best
 * part (the chorus or the first strong line) instead of the intro.
 */
export interface ScrapbookTrack {
  id: string;
  title: string;
  artist: string;
  note: string;
  youtubeId: string;
  startSeconds: number;
  durationSeconds: number;
  startHint: string;
}

/**
 * The soundtrack for the whole anniversary experience. The storybook and
 * the scrapbook album share one persistent player. Songs play through the
 * official YouTube embeds, starting at their best parts, then move on to
 * the next song. No audio files are stored on this site.
 */
export interface ScrapbookMusicConfig {
  defaultVolume: number;
  sourceNote: string;
  labels: ScrapbookMusicLabels;
  tracks: ScrapbookTrack[];
}

const config = rawConfig as ScrapbookMusicConfig;

export function getScrapbookMusic(): ScrapbookMusicConfig {
  return config;
}
