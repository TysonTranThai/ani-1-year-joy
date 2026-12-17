import rawConfig from "../content/scrapbook-music.json";

export interface ScrapbookMusicLabels {
  eyebrow: string;
  play: string;
  pause: string;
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
 * The soundtrack for the whole anniversary experience — the storybook and
 * the scrapbook album share one persistent player. "Sweet" plays through
 * the official YouTube embed, starting at the first chorus (0:40) so the
 * first words Joy hears are "It's so sweet, knowing that you love me".
 * No audio files are stored on this site.
 */
export interface ScrapbookMusicConfig {
  trackTitle: string;
  trackArtist: string;
  youtubeId: string;
  startSeconds: number;
  durationSeconds: number;
  defaultVolume: number;
  startHint: string;
  sourceNote: string;
  labels: ScrapbookMusicLabels;
}

const config = rawConfig as ScrapbookMusicConfig;

export function getScrapbookMusic(): ScrapbookMusicConfig {
  return config;
}
