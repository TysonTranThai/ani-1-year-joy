import { ANNIVERSARY_DATE, ANNIVERSARY_TIMEZONE, parseDateISO } from "./countdown";
import type {
  MilestoneIcon,
  SiteContentDocument,
  StoryPhoto,
} from "./types";

export const DEFAULT_PHOTO_SOURCES = [
  "/images/joy-photo-placeholder.svg",
  "/images/memory-01.webp",
  "/images/memory-02.webp",
  "/images/memory-04.webp",
  "/images/memory-06.webp",
  "/images/memory-05.webp",
  "/images/memory-05.svg",
] as const;

export const DEFAULT_CHAT_SOURCES = ["/images/joy-chat-placeholder.svg"] as const;

const MILESTONE_ICONS: readonly MilestoneIcon[] = [
  "spark",
  "heart",
  "flower",
  "coffee",
  "camera",
  "star",
  "home",
  "ring",
];

const BRACKET_PATTERN = /\[[^\[\]]{1,240}\]/;

export function hasBracketPlaceholder(value: string): boolean {
  return BRACKET_PATTERN.test(value);
}

export function isMilestoneIcon(value: unknown): value is MilestoneIcon {
  return typeof value === "string" && (MILESTONE_ICONS as readonly string[]).includes(value);
}

export function milestoneIcons(): readonly MilestoneIcon[] {
  return MILESTONE_ICONS;
}

export interface ValidationSuccess {
  ok: true;
  content: SiteContentDocument;
}

export interface ValidationFailure {
  ok: false;
  errors: string[];
}

export type ValidationResult = ValidationSuccess | ValidationFailure;

class FieldError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) throw new FieldError(`${path} must be an object.`);
  return value;
}

function cleanText(value: unknown, path: string, min: number, max: number): string {
  if (typeof value !== "string") throw new FieldError(`${path} must be text.`);
  // Remove control characters except newlines and tabs, normalize line endings.
  const cleaned = value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  if (cleaned.length < min) {
    throw new FieldError(
      min === 1 ? `${path} cannot be empty.` : `${path} must be at least ${min} characters.`,
    );
  }
  if (cleaned.length > max) {
    throw new FieldError(`${path} must be ${max} characters or fewer.`);
  }
  return cleaned;
}

function optionalUrl(value: unknown, path: string): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new FieldError(`${path} must be text.`);
  const url = value.trim();
  if (!url) return "";
  if (url.length > 1200) throw new FieldError(`${path} is too long.`);
  if (url.startsWith("/")) {
    if (url.includes("..") || url.includes("\\") || url.includes("//")) {
      throw new FieldError(`${path} contains an unsafe path.`);
    }
    if (!url.startsWith("/api/media/uploads/") && !url.startsWith("/images/")) {
      throw new FieldError(`${path} must point to an uploaded file or a site asset.`);
    }
    return url;
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new FieldError(`${path} must be a full https:// link or an uploaded file.`);
  }
  if (parsed.protocol !== "https:") {
    throw new FieldError(`${path} must use https://.`);
  }
  return parsed.toString();
}

function requireUrl(value: unknown, path: string): string {
  const url = typeof value === "string" ? value.trim() : "";
  if (!url) throw new FieldError(`${path} cannot be empty.`);
  return optionalUrl(url, path);
}

function stringArray(value: unknown, path: string, min: number, max: number, maxLen: number): string[] {
  if (!Array.isArray(value)) throw new FieldError(`${path} must be a list.`);
  if (value.length < min) throw new FieldError(`${path} needs at least ${min} item(s).`);
  if (value.length > max) throw new FieldError(`${path} can have at most ${max} items.`);
  return value.map((entry, index) => cleanText(entry, `${path}[${index + 1}]`, 1, maxLen));
}

function safeId(value: unknown, fallback: string, seen: Set<string>): string {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  let id = raw.replace(/[^a-z0-9_-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  if (!id) id = fallback;
  let unique = id;
  let n = 2;
  while (seen.has(unique)) {
    unique = `${id}-${n}`;
    n += 1;
  }
  seen.add(unique);
  return unique;
}

/**
 * Recompute every placeholder flag from the content itself.
 * Placeholder flags sent by a client are ignored, so the banner and badges
 * disappear only when the real words, photos and songs are in place.
 */
function hasBracketIn(values: string[]): boolean {
  return values.some(hasBracketPlaceholder);
}

function storyPhotoPlaceholder(photo: StoryPhoto): boolean {
  return (
    hasBracketPlaceholder(photo.caption) ||
    hasBracketPlaceholder(photo.alt) ||
    (DEFAULT_PHOTO_SOURCES as readonly string[]).includes(photo.src)
  );
}

export function recomputePlaceholders(content: SiteContentDocument): SiteContentDocument {
  const photos = content.album.photos.map((photo) => ({
    ...photo,
    placeholder:
      hasBracketPlaceholder(photo.caption) ||
      hasBracketPlaceholder(photo.note) ||
      hasBracketPlaceholder(photo.date) ||
      (DEFAULT_PHOTO_SOURCES as readonly string[]).includes(photo.src),
  }));
  const beginningPhotos = content.beginning.photos.map((photo) => ({
    ...photo,
    placeholder: storyPhotoPlaceholder(photo),
  }));
  const firstItems = content.firsts.items.map((item) => {
    const photo = { ...item.photo, placeholder: storyPhotoPlaceholder(item.photo) };
    return {
      ...item,
      photo,
      placeholder:
        hasBracketPlaceholder(item.label) ||
        hasBracketPlaceholder(item.date) ||
        hasBracketPlaceholder(item.title) ||
        hasBracketPlaceholder(item.text) ||
        photo.placeholder,
    };
  });
  const milestones = content.timeline.milestones.map((item) => ({
    ...item,
    placeholder:
      hasBracketPlaceholder(item.title) ||
      hasBracketPlaceholder(item.text) ||
      hasBracketPlaceholder(item.date),
  }));
  const chatShots = content.chats.shots.map((shot) => ({
    ...shot,
    placeholder:
      hasBracketPlaceholder(shot.caption) ||
      hasBracketPlaceholder(shot.note) ||
      hasBracketPlaceholder(shot.date) ||
      (DEFAULT_CHAT_SOURCES as readonly string[]).includes(shot.src),
  }));
  const songs = content.music.songs.map((song) => ({
    ...song,
    placeholder:
      hasBracketPlaceholder(song.title) ||
      hasBracketPlaceholder(song.artist) ||
      hasBracketPlaceholder(song.note),
  }));
  const reasons = content.reasons.items.map((item) => ({
    ...item,
    placeholder: hasBracketPlaceholder(item.title) || hasBracketPlaceholder(item.note),
  }));
  const letterPlaceholder =
    hasBracketPlaceholder(content.letter.salutation) ||
    hasBracketPlaceholder(content.letter.signature) ||
    hasBracketPlaceholder(content.letter.ps) ||
    content.letter.paragraphs.some(hasBracketPlaceholder);
  const finalePlaceholder =
    hasBracketPlaceholder(content.finale.title) ||
    hasBracketPlaceholder(content.finale.message) ||
    hasBracketPlaceholder(content.finale.finalLine) ||
    hasBracketPlaceholder(content.finale.signature);
  const beginningPlaceholder =
    hasBracketIn([
      content.beginning.eyebrow,
      content.beginning.title,
      content.beginning.subtitle,
      content.beginning.dateLabel,
      content.beginning.photoNote,
      ...content.beginning.paragraphs,
    ]) || beginningPhotos.some((photo) => photo.placeholder);
  const fiveDaysPlaceholder = hasBracketIn([
    content.fiveDays.eyebrow,
    content.fiveDays.title,
    content.fiveDays.subtitle,
    content.fiveDays.startDate,
    content.fiveDays.startTitle,
    content.fiveDays.startText,
    content.fiveDays.endDate,
    content.fiveDays.endTitle,
    content.fiveDays.endText,
    content.fiveDays.bridgeTitle,
    content.fiveDays.bridgeText,
    content.fiveDays.note,
  ]);
  const firstsPlaceholder =
    hasBracketIn([content.firsts.eyebrow, content.firsts.title, content.firsts.subtitle]) ||
    firstItems.some((item) => item.placeholder);
  const nightPlaceholder =
    hasBracketIn([
      content.night.eyebrow,
      content.night.title,
      content.night.subtitle,
      content.night.whenLabel,
      content.night.whenText,
      content.night.ticketLabel,
      content.night.ticketTitle,
      content.night.ticketNote,
      content.night.closingNote,
      ...content.night.paragraphs,
    ]);

  return {
    ...content,
    letter: { ...content.letter, placeholder: letterPlaceholder },
    album: { ...content.album, photos, placeholder: photos.some((p) => p.placeholder) },
    timeline: {
      ...content.timeline,
      milestones,
      placeholder: milestones.some((m) => m.placeholder),
    },
    beginning: {
      ...content.beginning,
      photos: beginningPhotos,
      placeholder: beginningPlaceholder,
    },
    fiveDays: { ...content.fiveDays, placeholder: fiveDaysPlaceholder },
    firsts: {
      ...content.firsts,
      items: firstItems,
      placeholder: firstsPlaceholder,
    },
    night: { ...content.night, placeholder: nightPlaceholder },
    chats: {
      ...content.chats,
      shots: chatShots,
      placeholder: chatShots.some((shot) => shot.placeholder),
    },
    music: { ...content.music, songs, placeholder: songs.some((s) => s.placeholder) },
    reasons: { ...content.reasons, items: reasons, placeholder: reasons.some((r) => r.placeholder) },
    finale: { ...content.finale, placeholder: finalePlaceholder },
  };
}

/** True when anything a guest sees still uses sample content. */
export function contentHasPlaceholders(content: SiteContentDocument): boolean {
  return (
    hasBracketPlaceholder(content.site.partnerName) ||
    hasBracketPlaceholder(content.site.fromName) ||
    hasBracketPlaceholder(content.site.cover.headline) ||
    content.letter.placeholder ||
    content.album.placeholder ||
    content.timeline.placeholder ||
    content.beginning.placeholder ||
    content.fiveDays.placeholder ||
    content.firsts.placeholder ||
    content.night.placeholder ||
    content.chats.placeholder ||
    content.music.placeholder ||
    content.reasons.placeholder ||
    content.finale.placeholder
  );
}

/**
 * Validate and normalize content coming from JSON storage or the admin API.
 * Returns clear, path-specific errors instead of silently dropping bad data.
 */
function validateStoryPhoto(entry: unknown, path: string, seen: Set<string>): StoryPhoto {
  const p = record(entry, path);
  return {
    id: safeId(p.id, `${path.split(".").pop() || "photo"}-photo`, seen),
    src: requireUrl(p.src, `${path}.src`),
    alt: cleanText(p.alt, `${path}.alt`, 1, 260),
    caption: cleanText(p.caption, `${path}.caption`, 1, 160),
    placeholder: false,
  };
}

export function validateContent(input: unknown): ValidationResult {
  const errors: string[] = [];
  try {
    const root = record(input, "content");
    if (root.version !== 1) throw new FieldError("Unsupported content version.");

    const siteRaw = record(root.site, "site");
    const coverRaw = record(siteRaw.cover, "site.cover");

    const anniversaryDate = cleanText(siteRaw.anniversaryDate, "site.anniversaryDate", 10, 10);
    parseDateISO(anniversaryDate);
    if (anniversaryDate !== ANNIVERSARY_DATE) {
      throw new FieldError(`site.anniversaryDate must be ${ANNIVERSARY_DATE}.`);
    }
    const timezone = cleanText(siteRaw.timezone, "site.timezone", 1, 64);
    if (timezone !== ANNIVERSARY_TIMEZONE) {
      throw new FieldError(`site.timezone must be ${ANNIVERSARY_TIMEZONE}.`);
    }

    const site = {
      title: cleanText(siteRaw.title, "site.title", 1, 100),
      partnerName: cleanText(siteRaw.partnerName, "site.partnerName", 1, 60),
      fromName: cleanText(siteRaw.fromName, "site.fromName", 1, 60),
      anniversaryDate,
      timezone,
      seoDescription: cleanText(siteRaw.seoDescription, "site.seoDescription", 10, 300),
      cover: {
        kicker: cleanText(coverRaw.kicker, "site.cover.kicker", 1, 140),
        eyebrow: cleanText(coverRaw.eyebrow, "site.cover.eyebrow", 1, 140),
        headline: cleanText(coverRaw.headline, "site.cover.headline", 1, 120),
        subheading: cleanText(coverRaw.subheading, "site.cover.subheading", 1, 80),
        yesLabel: cleanText(coverRaw.yesLabel, "site.cover.yesLabel", 1, 32),
        noLabel: cleanText(coverRaw.noLabel, "site.cover.noLabel", 1, 32),
        noReplies: stringArray(coverRaw.noReplies, "site.cover.noReplies", 1, 6, 90),
        footnote: cleanText(coverRaw.footnote, "site.cover.footnote", 1, 140),
      },
    };

    const heroRaw = record(root.hero, "hero");
    const hero = {
      eyebrow: cleanText(heroRaw.eyebrow, "hero.eyebrow", 1, 120),
      scriptLine: cleanText(heroRaw.scriptLine, "hero.scriptLine", 1, 60),
      titleLine: cleanText(heroRaw.titleLine, "hero.titleLine", 1, 60),
      intro: cleanText(heroRaw.intro, "hero.intro", 1, 500),
      note: cleanText(heroRaw.note, "hero.note", 1, 200),
      dateRibbon: cleanText(heroRaw.dateRibbon, "hero.dateRibbon", 1, 40),
      countdownTitle: cleanText(heroRaw.countdownTitle, "hero.countdownTitle", 1, 120),
      countdownSubtitle: cleanText(heroRaw.countdownSubtitle, "hero.countdownSubtitle", 1, 160),
      duringTitle: cleanText(heroRaw.duringTitle, "hero.duringTitle", 1, 120),
      duringMessage: cleanText(heroRaw.duringMessage, "hero.duringMessage", 1, 600),
      afterTitle: cleanText(heroRaw.afterTitle, "hero.afterTitle", 1, 120),
      afterMessage: cleanText(heroRaw.afterMessage, "hero.afterMessage", 1, 600),
      primaryCta: cleanText(heroRaw.primaryCta, "hero.primaryCta", 1, 40),
      secondaryCta: cleanText(heroRaw.secondaryCta, "hero.secondaryCta", 1, 40),
      scrollHint: cleanText(heroRaw.scrollHint, "hero.scrollHint", 1, 40),
    };

    const letterRaw = record(root.letter, "letter");
    const letter = {
      eyebrow: cleanText(letterRaw.eyebrow, "letter.eyebrow", 1, 120),
      title: cleanText(letterRaw.title, "letter.title", 1, 120),
      dateLine: cleanText(letterRaw.dateLine, "letter.dateLine", 1, 80),
      salutation: cleanText(letterRaw.salutation, "letter.salutation", 1, 140),
      paragraphs: stringArray(letterRaw.paragraphs, "letter.paragraphs", 1, 12, 1600),
      closing: cleanText(letterRaw.closing, "letter.closing", 1, 80),
      signature: cleanText(letterRaw.signature, "letter.signature", 1, 80),
      ps: cleanText(letterRaw.ps, "letter.ps", 1, 360),
      placeholder: false,
    };

    const albumRaw = record(root.album, "album");
    const photosRaw = albumRaw.photos;
    if (!Array.isArray(photosRaw)) throw new FieldError("album.photos must be a list.");
    if (photosRaw.length < 1) throw new FieldError("album.photos needs at least 1 photo.");
    if (photosRaw.length > 20) throw new FieldError("album.photos can have at most 20 photos.");
    const photoIds = new Set<string>();
    const photos = photosRaw.map((entry, index) => {
      const p = record(entry, `album.photos[${index + 1}]`);
      return {
        id: safeId(p.id, `photo-${index + 1}`, photoIds),
        src: requireUrl(p.src, `album.photos[${index + 1}].src`),
        alt: cleanText(p.alt, `album.photos[${index + 1}].alt`, 1, 240),
        caption: cleanText(p.caption, `album.photos[${index + 1}].caption`, 1, 140),
        date: cleanText(p.date, `album.photos[${index + 1}].date`, 1, 80),
        note: cleanText(p.note, `album.photos[${index + 1}].note`, 1, 900),
        placeholder: false,
      };
    });
    const album = {
      eyebrow: cleanText(albumRaw.eyebrow, "album.eyebrow", 1, 120),
      title: cleanText(albumRaw.title, "album.title", 1, 120),
      subtitle: cleanText(albumRaw.subtitle, "album.subtitle", 1, 500),
      coverNote: cleanText(albumRaw.coverNote, "album.coverNote", 1, 300),
      coverCaption: cleanText(albumRaw.coverCaption, "album.coverCaption", 1, 80),
      lightboxHint: cleanText(albumRaw.lightboxHint, "album.lightboxHint", 1, 160),
      placeholderTag: cleanText(albumRaw.placeholderTag, "album.placeholderTag", 1, 40),
      closeLabel: cleanText(albumRaw.closeLabel, "album.closeLabel", 1, 40),
      placeholder: false,
      photos,
    };

    const timelineRaw = record(root.timeline, "timeline");
    const milestonesRaw = timelineRaw.milestones;
    if (!Array.isArray(milestonesRaw)) throw new FieldError("timeline.milestones must be a list.");
    if (milestonesRaw.length < 1) throw new FieldError("timeline.milestones needs at least 1 milestone.");
    if (milestonesRaw.length > 10) throw new FieldError("timeline.milestones can have at most 10 milestones.");
    const milestoneIds = new Set<string>();
    const milestones = milestonesRaw.map((entry, index) => {
      const m = record(entry, `timeline.milestones[${index + 1}]`);
      if (!isMilestoneIcon(m.icon)) {
        throw new FieldError(`timeline.milestones[${index + 1}].icon is not a supported icon.`);
      }
      return {
        id: safeId(m.id, `moment-${index + 1}`, milestoneIds),
        icon: m.icon,
        date: cleanText(m.date, `timeline.milestones[${index + 1}].date`, 1, 80),
        title: cleanText(m.title, `timeline.milestones[${index + 1}].title`, 1, 140),
        text: cleanText(m.text, `timeline.milestones[${index + 1}].text`, 1, 900),
        placeholder: false,
      };
    });
    const timeline = {
      eyebrow: cleanText(timelineRaw.eyebrow, "timeline.eyebrow", 1, 120),
      title: cleanText(timelineRaw.title, "timeline.title", 1, 120),
      subtitle: cleanText(timelineRaw.subtitle, "timeline.subtitle", 1, 500),
      closingNote: cleanText(timelineRaw.closingNote, "timeline.closingNote", 1, 200),
      placeholder: false,
      milestones,
    };

    const beginningRaw = record(root.beginning, "beginning");
    const beginningPhotosRaw = beginningRaw.photos;
    if (!Array.isArray(beginningPhotosRaw)) throw new FieldError("beginning.photos must be a list.");
    if (beginningPhotosRaw.length < 1) throw new FieldError("beginning.photos needs at least 1 photo.");
    if (beginningPhotosRaw.length > 4) throw new FieldError("beginning.photos can have at most 4 photos.");
    const beginningPhotoIds = new Set<string>();
    const beginning = {
      eyebrow: cleanText(beginningRaw.eyebrow, "beginning.eyebrow", 1, 120),
      title: cleanText(beginningRaw.title, "beginning.title", 1, 140),
      subtitle: cleanText(beginningRaw.subtitle, "beginning.subtitle", 1, 500),
      dateLabel: cleanText(beginningRaw.dateLabel, "beginning.dateLabel", 1, 80),
      paragraphs: stringArray(beginningRaw.paragraphs, "beginning.paragraphs", 1, 5, 900),
      photoNote: cleanText(beginningRaw.photoNote, "beginning.photoNote", 1, 200),
      placeholder: false,
      photos: beginningPhotosRaw.map((entry, index) =>
        validateStoryPhoto(entry, `beginning.photos[${index + 1}]`, beginningPhotoIds),
      ),
    };

    const fiveDaysRaw = record(root.fiveDays, "fiveDays");
    const fiveDays = {
      eyebrow: cleanText(fiveDaysRaw.eyebrow, "fiveDays.eyebrow", 1, 120),
      title: cleanText(fiveDaysRaw.title, "fiveDays.title", 1, 140),
      subtitle: cleanText(fiveDaysRaw.subtitle, "fiveDays.subtitle", 1, 500),
      startDate: cleanText(fiveDaysRaw.startDate, "fiveDays.startDate", 1, 80),
      startTitle: cleanText(fiveDaysRaw.startTitle, "fiveDays.startTitle", 1, 140),
      startText: cleanText(fiveDaysRaw.startText, "fiveDays.startText", 1, 900),
      endDate: cleanText(fiveDaysRaw.endDate, "fiveDays.endDate", 1, 80),
      endTitle: cleanText(fiveDaysRaw.endTitle, "fiveDays.endTitle", 1, 140),
      endText: cleanText(fiveDaysRaw.endText, "fiveDays.endText", 1, 900),
      bridgeTitle: cleanText(fiveDaysRaw.bridgeTitle, "fiveDays.bridgeTitle", 1, 140),
      bridgeText: cleanText(fiveDaysRaw.bridgeText, "fiveDays.bridgeText", 1, 900),
      note: cleanText(fiveDaysRaw.note, "fiveDays.note", 1, 360),
      placeholder: false,
    };

    const firstsRaw = record(root.firsts, "firsts");
    const firstItemsRaw = firstsRaw.items;
    if (!Array.isArray(firstItemsRaw)) throw new FieldError("firsts.items must be a list.");
    if (firstItemsRaw.length < 1) throw new FieldError("firsts.items needs at least 1 first.");
    if (firstItemsRaw.length > 4) throw new FieldError("firsts.items can have at most 4 firsts.");
    const firstIds = new Set<string>();
    const firstItems = firstItemsRaw.map((entry, index) => {
      const item = record(entry, `firsts.items[${index + 1}]`);
      const id = safeId(item.id, `first-${index + 1}`, firstIds);
      return {
        id,
        label: cleanText(item.label, `firsts.items[${index + 1}].label`, 1, 60),
        date: cleanText(item.date, `firsts.items[${index + 1}].date`, 1, 80),
        title: cleanText(item.title, `firsts.items[${index + 1}].title`, 1, 140),
        text: cleanText(item.text, `firsts.items[${index + 1}].text`, 1, 900),
        placeholder: false,
        photo: validateStoryPhoto(item.photo, `firsts.items[${index + 1}].photo`, new Set([`${id}-photo`])),
      };
    });
    const firsts = {
      eyebrow: cleanText(firstsRaw.eyebrow, "firsts.eyebrow", 1, 120),
      title: cleanText(firstsRaw.title, "firsts.title", 1, 140),
      subtitle: cleanText(firstsRaw.subtitle, "firsts.subtitle", 1, 500),
      placeholder: false,
      items: firstItems,
    };

    const nightRaw = record(root.night, "night");
    const night = {
      eyebrow: cleanText(nightRaw.eyebrow, "night.eyebrow", 1, 120),
      title: cleanText(nightRaw.title, "night.title", 1, 140),
      subtitle: cleanText(nightRaw.subtitle, "night.subtitle", 1, 500),
      whenLabel: cleanText(nightRaw.whenLabel, "night.whenLabel", 1, 80),
      whenText: cleanText(nightRaw.whenText, "night.whenText", 1, 500),
      paragraphs: stringArray(nightRaw.paragraphs, "night.paragraphs", 1, 4, 900),
      ticketLabel: cleanText(nightRaw.ticketLabel, "night.ticketLabel", 1, 60),
      ticketTitle: cleanText(nightRaw.ticketTitle, "night.ticketTitle", 1, 140),
      ticketNote: cleanText(nightRaw.ticketNote, "night.ticketNote", 1, 240),
      closingNote: cleanText(nightRaw.closingNote, "night.closingNote", 1, 400),
      placeholder: false,
    };

    const chatsRaw = record(root.chats, "chats");
    const shotsRaw = chatsRaw.shots;
    if (!Array.isArray(shotsRaw)) throw new FieldError("chats.shots must be a list.");
    if (shotsRaw.length < 1) throw new FieldError("chats.shots needs at least 1 screenshot.");
    if (shotsRaw.length > 6) throw new FieldError("chats.shots can have at most 6 screenshots.");
    const shotIds = new Set<string>();
    const shots = shotsRaw.map((entry, index) => {
      const shot = record(entry, `chats.shots[${index + 1}]`);
      return {
        id: safeId(shot.id, `chat-${index + 1}`, shotIds),
        src: requireUrl(shot.src, `chats.shots[${index + 1}].src`),
        alt: cleanText(shot.alt, `chats.shots[${index + 1}].alt`, 1, 300),
        caption: cleanText(shot.caption, `chats.shots[${index + 1}].caption`, 1, 140),
        date: cleanText(shot.date, `chats.shots[${index + 1}].date`, 1, 80),
        note: cleanText(shot.note, `chats.shots[${index + 1}].note`, 1, 900),
        placeholder: false,
      };
    });
    const chats = {
      eyebrow: cleanText(chatsRaw.eyebrow, "chats.eyebrow", 1, 120),
      title: cleanText(chatsRaw.title, "chats.title", 1, 120),
      subtitle: cleanText(chatsRaw.subtitle, "chats.subtitle", 1, 500),
      note: cleanText(chatsRaw.note, "chats.note", 1, 500),
      emptyNote: cleanText(chatsRaw.emptyNote, "chats.emptyNote", 1, 500),
      placeholderTag: cleanText(chatsRaw.placeholderTag, "chats.placeholderTag", 1, 40),
      closeLabel: cleanText(chatsRaw.closeLabel, "chats.closeLabel", 1, 40),
      nextLabel: cleanText(chatsRaw.nextLabel, "chats.nextLabel", 1, 40),
      previousLabel: cleanText(chatsRaw.previousLabel, "chats.previousLabel", 1, 40),
      lightboxHint: cleanText(chatsRaw.lightboxHint, "chats.lightboxHint", 1, 160),
      placeholder: false,
      shots,
    };

    const musicRaw = record(root.music, "music");
    const songsRaw = musicRaw.songs;
    if (!Array.isArray(songsRaw)) throw new FieldError("music.songs must be a list.");
    if (songsRaw.length < 1) throw new FieldError("music.songs needs at least 1 song.");
    if (songsRaw.length > 12) throw new FieldError("music.songs can have at most 12 songs.");
    const songIds = new Set<string>();
    const songs = songsRaw.map((entry, index) => {
      const s = record(entry, `music.songs[${index + 1}]`);
      return {
        id: safeId(s.id, `song-${index + 1}`, songIds),
        title: cleanText(s.title, `music.songs[${index + 1}].title`, 1, 140),
        artist: cleanText(s.artist, `music.songs[${index + 1}].artist`, 1, 140),
        note: cleanText(s.note, `music.songs[${index + 1}].note`, 1, 400),
        artwork: optionalUrl(s.artwork, `music.songs[${index + 1}].artwork`),
        placeholder: false,
      };
    });
    const music = {
      eyebrow: cleanText(musicRaw.eyebrow, "music.eyebrow", 1, 120),
      title: cleanText(musicRaw.title, "music.title", 1, 120),
      subtitle: cleanText(musicRaw.subtitle, "music.subtitle", 1, 500),
      placeholderNotice: cleanText(musicRaw.placeholderNotice, "music.placeholderNotice", 1, 400),
      nowPlayingLabel: cleanText(musicRaw.nowPlayingLabel, "music.nowPlayingLabel", 1, 60),
      pausedLabel: cleanText(musicRaw.pausedLabel, "music.pausedLabel", 1, 60),
      listenNote: cleanText(musicRaw.listenNote, "music.listenNote", 1, 400),
      placeholder: false,
      songs,
    };

    const reasonsRaw = record(root.reasons, "reasons");
    const itemsRaw = reasonsRaw.items;
    if (!Array.isArray(itemsRaw)) throw new FieldError("reasons.items must be a list.");
    if (itemsRaw.length < 1) throw new FieldError("reasons.items needs at least 1 reason.");
    if (itemsRaw.length > 12) throw new FieldError("reasons.items can have at most 12 reasons.");
    const reasonIds = new Set<string>();
    const items = itemsRaw.map((entry, index) => {
      const r = record(entry, `reasons.items[${index + 1}]`);
      return {
        id: safeId(r.id, `reason-${index + 1}`, reasonIds),
        title: cleanText(r.title, `reasons.items[${index + 1}].title`, 1, 140),
        note: cleanText(r.note, `reasons.items[${index + 1}].note`, 1, 1200),
        placeholder: false,
      };
    });
    const reasons = {
      eyebrow: cleanText(reasonsRaw.eyebrow, "reasons.eyebrow", 1, 120),
      title: cleanText(reasonsRaw.title, "reasons.title", 1, 120),
      subtitle: cleanText(reasonsRaw.subtitle, "reasons.subtitle", 1, 500),
      hint: cleanText(reasonsRaw.hint, "reasons.hint", 1, 160),
      closeLabel: cleanText(reasonsRaw.closeLabel, "reasons.closeLabel", 1, 40),
      nextLabel: cleanText(reasonsRaw.nextLabel, "reasons.nextLabel", 1, 40),
      previousLabel: cleanText(reasonsRaw.previousLabel, "reasons.previousLabel", 1, 40),
      placeholder: false,
      items,
    };

    const finaleRaw = record(root.finale, "finale");
    const finale = {
      eyebrow: cleanText(finaleRaw.eyebrow, "finale.eyebrow", 1, 120),
      title: cleanText(finaleRaw.title, "finale.title", 1, 160),
      message: cleanText(finaleRaw.message, "finale.message", 1, 1200),
      promiseLine: cleanText(finaleRaw.promiseLine, "finale.promiseLine", 1, 240),
      finalLine: cleanText(finaleRaw.finalLine, "finale.finalLine", 1, 300),
      signature: cleanText(finaleRaw.signature, "finale.signature", 1, 80),
      dateDisplay: cleanText(finaleRaw.dateDisplay, "finale.dateDisplay", 1, 40),
      dateCaption: cleanText(finaleRaw.dateCaption, "finale.dateCaption", 1, 60),
      sealText: cleanText(finaleRaw.sealText, "finale.sealText", 1, 80),
      replayLabel: cleanText(finaleRaw.replayLabel, "finale.replayLabel", 1, 60),
      placeholder: false,
    };

    const footerRaw = record(root.footer, "footer");
    const footer = {
      note: cleanText(footerRaw.note, "footer.note", 1, 200),
      editorLabel: cleanText(footerRaw.editorLabel, "footer.editorLabel", 1, 60),
    };

    const normalized: SiteContentDocument = recomputePlaceholders({
      version: 1,
      site,
      hero,
      letter,
      album,
      timeline,
      beginning,
      fiveDays,
      firsts,
      night,
      chats,
      music,
      reasons,
      finale,
      footer,
    });
    return { ok: true, content: normalized };
  } catch (error) {
    if (error instanceof FieldError) {
      errors.push(error.message);
      return { ok: false, errors };
    }
    throw error;
  }
}
