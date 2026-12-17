import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { getScrapbookMusic } from "../lib/scrapbook-music";
import { getStorybook } from "../lib/storybook";

const ROOT = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf8");
const stripComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

test("the soundtrack is Cigarettes After Sex — Sweet", () => {
  const music = getScrapbookMusic();
  assert.equal(music.trackTitle, "Sweet");
  assert.equal(music.trackArtist, "Cigarettes After Sex");
  assert.equal(music.youtubeId, "pZ31pyTZdh0");
  assert.match(music.youtubeId, /^[\w-]{11}$/);
});

test("the music UI has no Watch on YouTube links or external song links", () => {
  const music = getScrapbookMusic();
  assert.equal("youtubeUrl" in music, false);
  for (const [name, value] of Object.entries(music.labels)) {
    assert.equal(/youtube/i.test(value), false, `label ${name} mentions YouTube`);
    assert.equal(/watch on/i.test(value), false, `label ${name} asks to watch on another site`);
  }
  assert.equal(/youtube/i.test(music.sourceNote), false);

  for (const file of [
    "components/MusicSection.tsx",
    "components/ScrapbookMusicProvider.tsx",
    "components/storybook/StorybookMusic.tsx",
    "components/storybook/VideoCollection.tsx",
  ]) {
    const code = stripComments(read(file));
    assert.equal(/youtube\.com|youtu\.be|Watch on YouTube/i.test(code), false, `${file} links to YouTube`);
    assert.equal(/ArrowUpRightIcon|player-link|music-dock-link|listenUrl|listenLinkLabel/.test(code), false, `${file} has an external music link`);
    assert.equal(/<a\b/.test(code), false, `${file} must not link out to other sites`);
  }

  const gallery = stripComments(read("components/storybook/VideoCollection.tsx"));
  assert.equal(/youtube\.com|youtu\.be|Songs we love/i.test(gallery), false);
  assert.equal(/ArrowUpRightIcon|songsUrl|songsLabel|storybook-ending-link/.test(gallery), false);
  const ending = getStorybook().ending as unknown as Record<string, unknown>;
  assert.equal("songsUrl" in ending, false);
  assert.equal("songsLabel" in ending, false);

  const content = read("content/default-content.json");
  assert.equal(/youtube\.com|youtu\.be/i.test(content), false);
  assert.equal(/listenUrl/.test(content), false);
});

test("playback starts at the first chorus (0:40) of Sweet and loops back to it", () => {
  const music = getScrapbookMusic();
  assert.equal(music.startSeconds, 40);
  assert.ok(music.startSeconds > 0 && music.startSeconds < music.durationSeconds * 0.5);
  assert.ok(music.startSeconds < music.durationSeconds);
  assert.match(music.startHint, /0:40/);
  assert.match(music.startHint, /It's so sweet/);
  assert.match(music.startHint, /knowing that you love me/i);

  const provider = read("components/ScrapbookMusicProvider.tsx");
  assert.match(provider, /target\.seekTo\(config\.startSeconds, true\)/);
  assert.match(provider, /state === 0 && intentRef\.current\.wantsPlay/);
  assert.match(provider, /seekTo\(config\.startSeconds, true\);\s*event\.target\.playVideo\(\)/);
});

test("music player labels and volume defaults are complete", () => {
  const music = getScrapbookMusic();
  assert.ok(music.defaultVolume > 0 && music.defaultVolume <= 100);
  assert.ok(music.sourceNote.length > 10);
  const entries = Object.entries(music.labels);
  assert.ok(entries.length >= 14);
  for (const [name, value] of entries) {
    assert.ok(typeof value === "string" && value.trim().length > 0, `missing label ${name}`);
  }
});

test("all uploaded videos are listed together, each with its own poster and existing file", () => {
  const book = getStorybook();
  const videoDir = path.join(ROOT, "public", "videos");
  const files = fs
    .readdirSync(videoDir)
    .filter((name) => /\.(mp4|mov|m4v|webm)$/i.test(name))
    .sort();
  assert.equal(files.length, 7);
  assert.equal(book.videos.items.length, 7);
  assert.deepEqual(book.videos.items.map((video) => path.basename(video.src)).sort(), files);
  for (const video of book.videos.items) {
    assert.equal(fs.existsSync(path.join(ROOT, "public", video.poster.replace(/^\//, ""))), true);
  }
  assert.equal(book.videos.silentLabel, "Silent");
  assert.match(book.videos.subtitle, /silent/i);
});

test("video gallery renders every player at once, muted, with controls and no autoplay", () => {
  const source = read("components/storybook/VideoCollection.tsx");
  const code = stripComments(source);
  assert.equal(/autoPlay|autoplay/i.test(code), false, "videos must never autoplay");
  assert.equal(source.includes("video-poster-btn"), false, "cards must not swap a poster for one active player");
  assert.equal(/activeId|setActiveId/.test(code), false, "no slideshow or single-video state");
  assert.match(source, /\bcontrols\b/);
  assert.match(source, /\bmuted\b/);
  assert.match(source, /playsInline/);
  assert.match(source, /poster=\{video\.poster\}/);
  assert.match(source, /video\.muted = true/);
  assert.match(source, /video\.volume = 0/);
  assert.match(source, /video\.pause\(\)/);
  assert.equal(/\.play\(\)/.test(code), false, "starting one video must never start another or any audio");
  assert.equal(/MusicSection|scrapbook-music|youtube|\.playVideo\(/i.test(code), false);
});

test("one persistent YouTube player lives in the shared provider; MusicSection is the dock UI", () => {
  const provider = read("components/ScrapbookMusicProvider.tsx");
  assert.match(provider, /getScrapbookMusic\(\)/);
  assert.match(provider, /loadYouTubeApi\(\)/);
  assert.match(provider, /new YT\.Player/);
  assert.match(provider, /player\.playVideo\(\)/);
  assert.match(provider, /\.pauseVideo\(\)/);
  assert.match(provider, /player\.mute\(\)/);
  assert.match(provider, /player\.unMute\(\)/);
  assert.match(provider, /player\.setVolume\(/);
  assert.match(provider, /player\.seekTo\(/);
  assert.match(provider, /pointerdown/);
  assert.equal(/<audio\b/.test(provider), false, "no local copyrighted audio file is used");

  const music = stripComments(read("components/MusicSection.tsx"));
  assert.match(music, /useScrapbookMusic\(\)/);
  assert.match(music, /data-testid="scrapbook-music-dock"/);
  assert.match(music, /data-testid="scrapbook-music-embed"/);
  assert.match(music, /scrapbook-music-play/);
  assert.match(music, /scrapbook-music-mute/);
  assert.match(music, /scrapbook-music-volume/);
  assert.match(music, /storybookOpen/);
  assert.equal(/loadYouTubeApi|new YT\.Player|<audio\b/.test(music), false, "MusicSection must not create its own player");

  const shell = read("components/JournalShell.tsx");
  assert.match(shell, /<ScrapbookMusicProvider storybookVisible=\{storybookVisible\}>/);
  assert.match(shell, /<MusicSection[\s\S]*storybookOpen=\{storybookVisible\}/);
  assert.match(shell, /<StorybookExperience[\s\S]*onExplore=\{exploreScrapbook\}/);

  // No other component creates a second YouTube player.
  for (const file of [
    "components/storybook/StorybookExperience.tsx",
    "components/storybook/StorybookMusic.tsx",
    "components/storybook/BookStage.tsx",
  ]) {
    const code = stripComments(read(file));
    assert.equal(/loadYouTubeApi|new YT\.Player|<audio\b/.test(code), false, `${file} must use the shared player`);
  }
});

test("music player handles autoplay and YouTube errors safely", () => {
  const provider = stripComments(read("components/ScrapbookMusicProvider.tsx"));
  assert.match(provider, /autoplay:\s*0/);
  assert.equal(/autoplay:\s*1/.test(provider), false, "the player must not request autoplay");
  assert.match(provider, /pointerdown/);
  assert.match(provider, /keydown/);
  assert.match(provider, /touchstart/);
  assert.match(provider, /event\.data === 100/);
  assert.match(provider, /event\.data === 101/);
  assert.match(provider, /event\.data === 150/);
  assert.match(provider, /event\.data === 153/);
  assert.match(provider, /setSourceState\("unavailable"\)/);
  assert.match(provider, /intentRef\.current\.wantsPlay/);

  const music = read("components/MusicSection.tsx");
  assert.match(music, /disabled=\{unavailable\}/);
  const pill = read("components/storybook/StorybookMusic.tsx");
  assert.match(pill, /disabled=\{unavailable\}/);
});

test("the storybook shares the one soundtrack at book level and never restarts it on page turns", () => {
  const storybook = stripComments(read("components/storybook/StorybookExperience.tsx"));
  assert.match(storybook, /useScrapbookMusic\(\)/);
  assert.match(storybook, /beginStorybook\(\)/);
  assert.equal(/<audio\b|sample-melody|new Audio|pauseVideo|stopAudio|startAudio/.test(storybook), false);
  assert.match(storybook, /const goVideos = useCallback\(\(\) => \{[\s\S]{0,700}setPhase\("videos"\)/);
  const goVideosBlock = storybook.match(/const goVideos = useCallback\(\(\) => \{([\s\S]*?)\}, \[/);
  assert.ok(goVideosBlock, "goVideos should exist");
  assert.equal(/togglePlay|pauseForCover|pauseVideo|seekTo|setPageIndex|beginStorybook/.test(goVideosBlock[1]), false);

  const bookStage = read("components/storybook/BookStage.tsx");
  assert.match(bookStage, /import StorybookMusic from "\.\/StorybookMusic"/);
  assert.match(bookStage, /<StorybookMusic \/>/);
  assert.equal((bookStage.match(/<StorybookMusic/g) ?? []).length, 1, "one book-level music player, not per page");

  const musicPill = read("components/storybook/StorybookMusic.tsx");
  assert.match(musicPill, /useScrapbookMusic\(\)/);
  assert.match(musicPill, /togglePlay/);
  assert.match(musicPill, /toggleMute/);
  assert.match(musicPill, /handleVolume/);
  assert.match(musicPill, /data-testid="storybook-music-play"/);
  assert.match(musicPill, /data-testid="storybook-music-mute"/);
  assert.match(musicPill, /data-testid="storybook-music-volume"/);

  const gallery = read("components/storybook/VideoCollection.tsx");
  assert.match(gallery, /<StorybookMusic \/>/);

  const provider = stripComments(read("components/ScrapbookMusicProvider.tsx"));
  assert.match(provider, /const beginStorybook = useCallback\(\(\) => \{[\s\S]{0,220}setBookOpened\(true\)/);
  assert.match(
    provider,
    /setUserPaused\(false\);\s*attemptPlay\(\);/,
    "opening the book must call playVideo inside the click event for Safari",
  );
  assert.match(provider, /const wantsPlay = interacted && !userPaused && \(!storybookVisible \|\| bookOpened\)/);
  const shell = read("components/JournalShell.tsx");
  assert.match(shell, /loadYouTubeApi\(\)/, "the YouTube API should preload before the gate is unlocked");

  const layout = read("app/layout.tsx");
  assert.match(layout, /import "\.\/styles\/music\.css"/);
  assert.match(layout, /import "\.\/styles\/storybook\.css"/);
});
