export type MilestoneIcon =
  | "spark"
  | "heart"
  | "flower"
  | "coffee"
  | "camera"
  | "star"
  | "home"
  | "ring";

export interface CoverContent {
  kicker: string;
  eyebrow: string;
  headline: string;
  subheading: string;
  yesLabel: string;
  noLabel: string;
  noReplies: string[];
  footnote: string;
}

export interface SiteContent {
  title: string;
  partnerName: string;
  fromName: string;
  anniversaryDate: string;
  timezone: string;
  seoDescription: string;
  cover: CoverContent;
}

export interface HeroContent {
  eyebrow: string;
  scriptLine: string;
  titleLine: string;
  intro: string;
  note: string;
  dateRibbon: string;
  countdownTitle: string;
  countdownSubtitle: string;
  duringTitle: string;
  duringMessage: string;
  afterTitle: string;
  afterMessage: string;
  primaryCta: string;
  secondaryCta: string;
  scrollHint: string;
}

export interface LetterContent {
  eyebrow: string;
  title: string;
  dateLine: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
  ps: string;
  placeholder: boolean;
}

export interface PhotoItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  date: string;
  note: string;
  placeholder: boolean;
}

export interface ChatShot {
  id: string;
  src: string;
  alt: string;
  caption: string;
  date: string;
  note: string;
  placeholder: boolean;
}

export interface ChatsContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  note: string;
  emptyNote: string;
  placeholderTag: string;
  closeLabel: string;
  nextLabel: string;
  previousLabel: string;
  lightboxHint: string;
  placeholder: boolean;
  shots: ChatShot[];
}

export interface AlbumContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  coverNote: string;
  coverCaption: string;
  lightboxHint: string;
  placeholderTag: string;
  closeLabel: string;
  placeholder: boolean;
  photos: PhotoItem[];
}

export interface MilestoneItem {
  id: string;
  icon: MilestoneIcon;
  date: string;
  title: string;
  text: string;
  placeholder: boolean;
}

export interface TimelineContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  closingNote: string;
  placeholder: boolean;
  milestones: MilestoneItem[];
}

export interface StoryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  placeholder: boolean;
}

export interface BeginningContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  paragraphs: string[];
  photoNote: string;
  placeholder: boolean;
  photos: StoryPhoto[];
}

export interface FiveDaysContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  startDate: string;
  startTitle: string;
  startText: string;
  endDate: string;
  endTitle: string;
  endText: string;
  bridgeTitle: string;
  bridgeText: string;
  note: string;
  placeholder: boolean;
}

export interface FirstItem {
  id: string;
  label: string;
  date: string;
  title: string;
  text: string;
  photo: StoryPhoto;
  placeholder: boolean;
}

export interface FirstsContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  placeholder: boolean;
  items: FirstItem[];
}

export interface NightContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  whenLabel: string;
  whenText: string;
  paragraphs: string[];
  ticketLabel: string;
  ticketTitle: string;
  ticketNote: string;
  closingNote: string;
  placeholder: boolean;
}

export interface SongItem {
  id: string;
  title: string;
  artist: string;
  note: string;
  artwork: string;
  placeholder: boolean;
}

export interface MusicContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  placeholderNotice: string;
  nowPlayingLabel: string;
  pausedLabel: string;
  listenNote: string;
  placeholder: boolean;
  songs: SongItem[];
}

export interface ReasonItem {
  id: string;
  title: string;
  note: string;
  placeholder: boolean;
}

export interface ReasonsContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  hint: string;
  closeLabel: string;
  nextLabel: string;
  previousLabel: string;
  placeholder: boolean;
  items: ReasonItem[];
}

export interface FinaleContent {
  eyebrow: string;
  title: string;
  message: string;
  promiseLine: string;
  finalLine: string;
  signature: string;
  dateDisplay: string;
  dateCaption: string;
  sealText: string;
  replayLabel: string;
  placeholder: boolean;
}

export interface FooterContent {
  note: string;
  editorLabel: string;
}

export interface SiteContentDocument {
  version: 1;
  site: SiteContent;
  hero: HeroContent;
  letter: LetterContent;
  album: AlbumContent;
  timeline: TimelineContent;
  beginning: BeginningContent;
  fiveDays: FiveDaysContent;
  firsts: FirstsContent;
  night: NightContent;
  chats: ChatsContent;
  music: MusicContent;
  reasons: ReasonsContent;
  finale: FinaleContent;
  footer: FooterContent;
}

export interface ContentResponse {
  content: SiteContentDocument;
  updatedAt: string | null;
  source: "default" | "saved";
}

export interface UploadResponse {
  url: string;
  key: string;
  contentType: string;
  size: number;
  kind: "image" | "audio";
}
