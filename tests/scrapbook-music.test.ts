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

const EXPECTED_TRACKS = [
  { title: "Cinnamon Girl", artist: "Lana Del Rey", youtubeId: "DCYmJDO2_IE", startSeconds: 52, durationSeconds: 301 },
  { title: "Romantic Story", artist: "Lemeria", youtubeId: "btujo1fG1wU", startSeconds: 15, durationSeconds: 130 },
  { title: "Love", artist: "Lana Del Rey", youtubeId: "3-NTv0CdFCk", startSeconds: 59, durationSeconds: 295 },
  { title: "Fade Into You", artist: "Mazzy Star", youtubeId: "avv2IIdDnnk", startSeconds: 15, durationSeconds: 296 },
  { title: "Until I Found You", artist: "Stephen Sanchez", youtubeId: "GxldQ9eX2wo", startSeconds: 33, durationSeconds: 176 },
  { title: "Birds of a Feather", artist: "Billie Eilish", youtubeId: "V9PVRfjEBTI", startSeconds: 41, durationSeconds: 231 },
] as const;

test("the soundtrack is a romantic playlist with Cinnamon Girl and Romantic Story, without Cigarettes After Sex", () => {
  const music = getScrapbookMusic();
  assert.ok(music.tracks.length >= 6);
  assert.equal(music.tracks[0].title, "Cinnamon Girl");
  assert.equal(music.tracks[1].title, "Romantic Story");

  for (const expected of EXPECTED_TRACKS) {
    const track = music.tracks.find((item) => item.title === expected.title);
    assert.ok(track, `missing track ${expected.title}`);
    assert.equal(track.artist, expected.artist);
    assert.equal(track.youtubeId, expected.youtubeId);
    assert.match(track.youtubeId, /^[\w-]{11}$/);
    assert.equal(track.startSeconds, expected.startSeconds);
    assert.equal(track.durationSeconds, expected.durationSeconds);
    assert.ok(track.note.trim().length > 10, `missing note for ${track.title}`);
    assert.ok(track.startHint.trim().length > 10, `missing start hint for ${track.title}`);
  }

  const seenIds = new Set<string>();
  for (const track of music.tracks) {
    assert.equal(seenIds.has(track.youtubeId), false, `duplicate video ${track.youtubeId}`);
    seenIds.add(track.youtubeId);
  }

  assert.equal(/cigarettes after sex/i.test(JSON.stringify(music)), false);
  assert.equal(music.tracks.some((track) => /^sweet$/i.test(track.title.trim())), false);

  const content = read("content/default-content.json");
  assert.equal(/cigarettes after sex/i.test(content), false);
  const parsed = JSON.parse(content) as {
    music: { songs: Array<{ title: string; artist: string; note: string }> };
    reasons: { items: Array<{ note: string }> };
  };
  assert.deepEqual(
    parsed.music.songs.map((song) => song.title),
    music.tracks.map((track) => track.title),
  );
  assert.deepEqual(
    parsed.music.songs.map((song) => song.artist),
    music.tracks.map((track) => track.artist),
  );
  for (const item of parsed.reasons.items) {
    assert.equal(/cigarettes after sex/i.test(item.note), false);
  }

  const admin = read("components/admin/SongsPanel.tsx");
  assert.equal(/cigarettes after sex/i.test(admin), false);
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

test("every song starts at its best part and the playlist moves to the next good part", () => {
  const music = getScrapbookMusic();

  for (const track of music.tracks) {
    assert.ok(Number.isInteger(track.startSeconds), `${track.title} start is not a whole second`);
    assert.ok(track.startSeconds > 0, `${track.title} should skip the intro`);
    assert.ok(track.startSeconds < track.durationSeconds * 0.5, `${track.title} should start at the good part`);
    assert.ok(track.startSeconds < track.durationSeconds);
    const clock = `${Math.floor(track.startSeconds / 60)}:${String(track.startSeconds % 60).padStart(2, "0")}`;
    assert.ok(track.startHint.includes(clock), `${track.title} hint should show ${clock}`);
  }

  const provider = stripComments(read("components/ScrapbookMusicProvider.tsx"));
  assert.match(
    provider,
    /start:\s*firstTrack\.startSeconds/,
    "the first song should load at its best part without playing on the cover",
  );
  assert.match(
    provider,
    /if \(index !== 0\) \{\s*target\.cueVideoById\(track\.youtubeId, track\.startSeconds\);\s*\}/,
    "the ready player must not reload the first song before the opening tap",
  );
  assert.equal(/target\.seekTo\(/.test(provider), false, "seeking on load must not start the music early");
  assert.match(
    provider,
    /if \(!player \|\| !playerReady\) return;/,
    "playVideo must only run on a ready player",
  );
  assert.match(provider, /state === 0 && intentRef\.current\.wantsPlay/);
  assert.match(provider, /const nextIndex = \(trackIndexRef\.current \+ 1\) % tracks\.length/);
  assert.match(provider, /setTrackIndex\(nextIndex\)/);
  assert.match(
    provider,
    /event\.target\.loadVideoById\(next\.youtubeId, next\.startSeconds\);\s*event\.target\.playVideo\(\)/,
    "the next song should start at its best part when the current song ends",
  );
  assert.match(
    provider,
    /player\.loadVideoById\(next\.youtubeId, next\.startSeconds\);\s*player\.playVideo\(\)/,
    "choosing or skipping to a song should start at its best part",
  );
  assert.match(
    provider,
    /const nextTrack = useCallback\(\(\) => \{[\s\S]{0,220}switchToTrack\(\(trackIndexRef\.current \+ 1\) % tracks\.length\)/,
  );
  assert.match(provider, /const selectTrack = useCallback\(\s*\(index: number\) => \{\s*switchToTrack\(index\);/);

  const musicSection = stripComments(read("components/MusicSection.tsx"));
  assert.match(musicSection, /onClick=\{\(\) => \{\s*if \(isCurrent\) togglePlay\(\);\s*else selectTrack\(index\);/);
  assert.match(musicSection, /onClick=\{nextTrack\}/);
  assert.match(musicSection, /data-start-seconds=\{active\.startSeconds\}/);
});

test("music player labels and volume defaults are complete", () => {
  const music = getScrapbookMusic();
  assert.ok(music.defaultVolume > 0 && music.defaultVolume <= 100);
  assert.ok(music.sourceNote.length > 10);
  const entries = Object.entries(music.labels);
  assert.ok(entries.length >= 15);
  for (const [name, value] of entries) {
    assert.ok(typeof value === "string" && value.trim().length > 0, `missing label ${name}`);
  }
  assert.ok(music.labels.next.trim().length > 0);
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
  assert.match(music, /scrapbook-music-next/);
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
  assert.match(musicPill, /activeTrack\.title/);
  assert.match(musicPill, /activeTrack\.artist/);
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
  assert.match(storybook, /const musicLoading = !playerReady && !unavailable/);
  assert.match(storybook, /if \(phase !== "closed" \|\| musicLoading\) return;/);
  assert.match(storybook, /musicLoading=\{musicLoading\}/);
  assert.match(storybook, /loadingLabel=\{labels\.loading\}/);
  assert.match(bookStage, /const openDisabled = opening \|\| musicLoading;/);
  assert.equal((bookStage.match(/disabled=\{openDisabled\}/g) ?? []).length, 2);
  assert.match(bookStage, /musicLoading \? loadingLabel : opening \? "Opening\.\.\." : cover\.openLabel/);
  assert.match(provider, /const wantsPlay = interacted && !userPaused && \(!storybookVisible \|\| bookOpened\)/);
  const shell = read("components/JournalShell.tsx");
  assert.match(shell, /loadYouTubeApi\(\)/, "the YouTube API should preload before the gate is unlocked");

  const layout = read("app/layout.tsx");
  assert.match(layout, /import "\.\/styles\/music\.css"/);
  assert.match(layout, /import "\.\/styles\/storybook\.css"/);
});
