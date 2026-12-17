import rawStorybook from "../content/storybook.json";
import { assetPath } from "./asset-path";

export type StoryLayout =
  | "title"
  | "intro"
  | "portrait"
  | "letter-photos"
  | "chat"
  | "letter"
  | "duo"
  | "trio"
  | "moodboard"
  | "keepsakes"
  | "strips"
  | "finale";

export type StoryTone = "blush" | "cream" | "white" | "rose";

export type StoryPhotoRatio = "portrait" | "landscape" | "square" | "tall";

export interface StoryPhoto {
  src: string;
  alt: string;
  caption?: string;
  ratio?: StoryPhotoRatio;
  /** Show the whole photo inside its frame (photo booth strips, prints, chats). */
  uncropped?: boolean;
}

export interface StoryBubble {
  side: "them" | "her";
  text: string;
}

export interface StoryPageData {
  id: string;
  layout: StoryLayout;
  tone?: StoryTone;
  date?: string;
  title?: string;
  text: string[];
  note?: string;
  photos: StoryPhoto[];
  bubbles?: StoryBubble[];
}

export interface StoryCover {
  kicker: string;
  title: string;
  subtitle: string;
  dedication: string;
  date: string;
  openLabel: string;
  hint: string;
  footnote: string;
}

export interface StoryControls {
  previous: string;
  next: string;
  pause: string;
  resume: string;
  skip: string;
  pageOf: string;
}

export interface StoryFinale {
  id: string;
  title: string;
  date: string;
  text: string[];
  finalLine: string;
  signature: string;
  nextLabel: string;
}

export interface StoryVideo {
  id: string;
  src: string;
  poster: string;
  title: string;
  caption: string;
  duration: string;
}

export interface StoryVideos {
  eyebrow: string;
  title: string;
  subtitle: string;
  silentLabel: string;
  items: StoryVideo[];
}

export interface StoryEnding {
  eyebrow: string;
  title: string;
  text: string;
  exploreLabel: string;
  replayLabel: string;
}

export interface StorybookData {
  cover: StoryCover;
  controls: StoryControls;
  pages: StoryPageData[];
  finale: StoryFinale;
  videos: StoryVideos;
  ending: StoryEnding;
}

export interface StoryPage extends StoryPageData {
  index: number;
  isFinale: boolean;
  durationMs: number;
}

export interface StorybookRuntime extends Omit<StorybookData, "pages"> {
  pages: StoryPage[];
}

const FINALE_DURATION_MS = 22000;

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Comfortable reading time for one page. Photographs stay longer than they look. */
export function readingDurationMs(page: StoryPageData): number {
  if (page.layout === "chat") return 17000;
  if (page.layout === "letter") return 13000;
  const words =
    page.text.reduce((total, paragraph) => total + countWords(paragraph), 0) +
    (page.note ? countWords(page.note) : 0);
  if (words === 0) {
    return 11000 + Math.min(page.photos.length, 4) * 600;
  }
  return Math.min(16000, Math.max(11000, 8000 + words * 80));
}

/** Attach reading order, index and timing to every storybook page. */
export function buildStorybook(data: StorybookData): StorybookRuntime {
  const pages: StoryPage[] = data.pages.map((page, index) => ({
    ...page,
    index,
    isFinale: false,
    durationMs: readingDurationMs(page),
  }));
  const finalePage: StoryPage = {
    id: data.finale.id,
    layout: "finale",
    tone: "rose",
    title: data.finale.title,
    date: data.finale.date,
    text: data.finale.text,
    photos: [],
    index: pages.length,
    isFinale: true,
    durationMs: FINALE_DURATION_MS,
  };
  pages.push(finalePage);
  return { ...data, pages };
}

function prefixStorybookAssets(data: StorybookData): StorybookData {
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      photos: page.photos.map((photo) => ({ ...photo, src: assetPath(photo.src) })),
    })),
    videos: {
      ...data.videos,
      items: data.videos.items.map((video) => ({
        ...video,
        src: assetPath(video.src),
        poster: assetPath(video.poster),
      })),
    },
  };
}

const storybookData = prefixStorybookAssets(rawStorybook as unknown as StorybookData);

export const storybook: StorybookRuntime = buildStorybook(storybookData);

export function getStorybook(): StorybookRuntime {
  return storybook;
}
