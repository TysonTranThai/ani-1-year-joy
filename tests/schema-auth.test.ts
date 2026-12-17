import test from "node:test";
import assert from "node:assert/strict";
import defaultJson from "../content/default-content.json";
import {
  ADMIN_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  createSessionToken,
  getAdminTokenFromCookieHeader,
  getSessionFromRequest,
  isSameOriginRequest,
  parseCookieHeader,
  verifyPassword,
  verifySessionToken,
} from "../lib/auth";
import {
  contentHasPlaceholders,
  recomputePlaceholders,
  validateContent,
} from "../lib/schema";
import type { SiteContentDocument } from "../lib/types";

function cloneDefault(): SiteContentDocument {
  return JSON.parse(JSON.stringify(defaultJson)) as SiteContentDocument;
}

function validatedDefault(): SiteContentDocument {
  const result = validateContent(cloneDefault());
  assert.ok(result.ok, result.ok ? "" : result.errors.join("; "));
  return result.content;
}

function fullyPersonalized(): SiteContentDocument {
  const doc = validatedDefault();
  doc.site.partnerName = "Mai";
  doc.site.fromName = "An";
  doc.letter.salutation = "My dearest Mai,";
  doc.letter.paragraphs = ["One year ago you walked into my life.", "Every ordinary day feels brighter with you."];
  doc.letter.signature = "An";
  doc.letter.ps = "P.S. I saved you the last piece of cake.";
  doc.album.photos = doc.album.photos.map((photo, index) => ({
    ...photo,
    src: `/api/media/uploads/00000000-0000-4000-8000-00000000000${index}.webp`,
    alt: `Our photo number ${index + 1}`,
    caption: `Our memory number ${index + 1}`,
    date: "June 2026",
    note: "This is a real story from our first year together.",
  }));
  doc.timeline.milestones = doc.timeline.milestones.map((item, index) => ({
    ...item,
    date: "2026",
    title: `Milestone number ${index + 1}`,
    text: "Something real happened on this day.",
  }));
  doc.chats.shots = doc.chats.shots.map((shot, index) => ({
    ...shot,
    src: `/api/media/uploads/11111111-1111-4111-8111-11111111111${index}.webp`,
    alt: `Our chat screenshot ${index + 1}`,
    caption: `First conversation ${index + 1}`,
    date: "December 13",
    note: "A real screenshot from our first Instagram conversation.",
  }));
  doc.music.songs = doc.music.songs.map((song, index) => ({
    ...song,
    title: `Our song number ${index + 1}`,
    artist: "A real artist",
    note: "This song reminds me of you.",
  }));
  doc.reasons.items = doc.reasons.items.map((item, index) => ({
    ...item,
    title: `Reason number ${index + 1}`,
    note: "Because of exactly who you are.",
  }));
  doc.finale.title = "Happy First Anniversary, Mai";
  doc.finale.message = "I love you today and every day.";
  doc.finale.finalLine = "Always us.";
  doc.finale.signature = "An";
  return doc;
}

test("default Joy content is valid with real photos and real chat screenshots", () => {
  const doc = validatedDefault();
  assert.equal(doc.site.partnerName, "Joy");
  assert.equal(doc.site.anniversaryDate, "2026-12-18");
  assert.equal(doc.site.timezone, "Asia/Ho_Chi_Minh");
  assert.equal(doc.album.photos.length, 19);
  assert.equal(doc.timeline.milestones.length, 7);
  assert.equal(doc.beginning.photos.length, 3);
  assert.equal(doc.beginning.paragraphs.length, 3);
  assert.equal(doc.fiveDays.placeholder, false);
  assert.equal(doc.firsts.items.length, 3);
  assert.equal(doc.chats.shots.length, 2);
  assert.equal(doc.music.songs.length, 6);
  assert.equal(doc.reasons.items.length, 8);
  assert.equal(doc.letter.placeholder, false);
  assert.equal(doc.album.placeholder, false);
  assert.equal(doc.timeline.placeholder, false);
  assert.equal(doc.beginning.placeholder, false);
  assert.equal(doc.firsts.placeholder, false);
  assert.equal(doc.chats.placeholder, false);
  assert.equal(doc.music.placeholder, false);
  assert.equal(doc.reasons.placeholder, false);
  assert.equal(doc.finale.placeholder, false);
  assert.equal(contentHasPlaceholders(doc), false);
  for (const photo of doc.album.photos) {
    assert.equal(photo.placeholder, false);
    assert.equal(photo.src.startsWith("/images/joy/"), true);
  }
  for (const photo of doc.beginning.photos) assert.equal(photo.placeholder, false);
  for (const item of doc.firsts.items) {
    assert.equal(item.placeholder, false);
    assert.equal(item.photo.placeholder, false);
  }
  for (const shot of doc.chats.shots) {
    assert.equal(shot.placeholder, false);
    assert.equal(shot.src.startsWith("/images/joy/"), true);
  }
  for (const song of doc.music.songs) assert.equal(song.placeholder, false);
  assert.deepEqual(
    doc.music.songs.map((song) => song.title),
    [
      "Cinnamon Girl",
      "Romantic Story",
      "Love",
      "Fade Into You",
      "Until I Found You",
      "Birds of a Feather",
    ],
  );
  const expectedArtists = [
    "Lana Del Rey",
    "Lemeria",
    "Lana Del Rey",
    "Mazzy Star",
    "Stephen Sanchez",
    "Billie Eilish",
  ];
  doc.music.songs.forEach((song, index) => {
    assert.equal(song.artist, expectedArtists[index]);
    assert.equal(/cigarettes after sex/i.test(`${song.title} ${song.artist} ${song.note}`), false);
  });
});

test("placeholder flags cannot be cleared by a client while sample media remains", () => {
  const doc = cloneDefault();
  doc.letter.placeholder = true;
  doc.album.placeholder = false;
  doc.album.photos[0].src = "/images/joy-photo-placeholder.svg";
  doc.album.photos[0].placeholder = false;
  doc.beginning.placeholder = false;
  doc.beginning.photos[0].src = "/images/joy-photo-placeholder.svg";
  doc.beginning.photos[0].placeholder = false;
  doc.firsts.placeholder = false;
  doc.firsts.items[0].placeholder = false;
  doc.firsts.items[0].photo.src = "/images/joy-photo-placeholder.svg";
  doc.firsts.items[0].photo.placeholder = false;
  doc.fiveDays.placeholder = false;
  doc.fiveDays.note = "[Draft note]";
  doc.timeline.placeholder = true;
  doc.timeline.milestones.forEach((m) => (m.placeholder = true));
  doc.chats.placeholder = false;
  doc.chats.shots.forEach((shot) => (shot.placeholder = false));
  doc.chats.shots[0].src = "/images/joy-chat-placeholder.svg";
  doc.music.placeholder = true;
  doc.music.songs.forEach((s) => (s.placeholder = true));
  doc.reasons.placeholder = true;
  doc.reasons.items.forEach((r) => (r.placeholder = true));
  doc.finale.placeholder = true;
  const result = validateContent(doc);
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.equal(result.content.album.placeholder, true);
  assert.equal(result.content.album.photos[0].placeholder, true);
  assert.equal(result.content.beginning.placeholder, true);
  assert.equal(result.content.beginning.photos[0].placeholder, true);
  assert.equal(result.content.firsts.placeholder, true);
  assert.equal(result.content.firsts.items[0].placeholder, true);
  assert.equal(result.content.firsts.items[0].photo.placeholder, true);
  assert.equal(result.content.fiveDays.placeholder, true);
  assert.equal(result.content.chats.placeholder, true);
  assert.equal(result.content.chats.shots[0].placeholder, true);
  assert.equal(result.content.letter.placeholder, false);
  assert.equal(result.content.music.songs[0].placeholder, false);
  assert.equal(result.content.timeline.milestones[0].placeholder, false);
  assert.equal(result.content.reasons.items[0].placeholder, false);
  assert.equal(result.content.finale.placeholder, false);
  assert.equal(contentHasPlaceholders(result.content), true);
});

test("real songs without placeholder text are not sample songs", () => {
  const doc = validatedDefault();
  assert.equal(doc.music.placeholder, false);
  assert.equal(doc.music.songs.every((song) => !song.placeholder), true);
  assert.equal(doc.music.songs.every((song) => !("audioUrl" in song) && !("listenUrl" in song)), true);
  doc.music.songs[0].title = "[Song title]";
  const result = validateContent(doc);
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.content.music.songs[0].placeholder, true);
    assert.equal(result.content.music.placeholder, true);
  }
});

test("changing names alone does not hide the sample banner", () => {
  const doc = validatedDefault();
  doc.site.partnerName = "Mai";
  doc.site.fromName = "An";
  doc.letter.salutation = "[Her name],";
  const result = validateContent(doc);
  assert.ok(result.ok);
  if (result.ok) assert.equal(contentHasPlaceholders(result.content), true);
});

test("a fully personalized journal clears every placeholder flag and the sample banner", () => {
  const result = validateContent(fullyPersonalized());
  assert.ok(result.ok, result.ok ? "" : result.errors.join("; "));
  if (!result.ok) return;
  const doc = result.content;
  assert.equal(doc.letter.placeholder, false);
  assert.equal(doc.album.placeholder, false);
  assert.equal(doc.album.photos.every((p) => !p.placeholder), true);
  assert.equal(doc.timeline.placeholder, false);
  assert.equal(doc.beginning.placeholder, false);
  assert.equal(doc.fiveDays.placeholder, false);
  assert.equal(doc.firsts.placeholder, false);
  assert.equal(doc.firsts.items.every((item) => !item.placeholder && !item.photo.placeholder), true);
  assert.equal(doc.chats.placeholder, false);
  assert.equal(doc.chats.shots.every((shot) => !shot.placeholder), true);
  assert.equal(doc.music.placeholder, false);
  assert.equal(doc.music.songs.every((s) => !s.placeholder), true);
  assert.equal(doc.reasons.placeholder, false);
  assert.equal(doc.finale.placeholder, false);
  assert.equal(contentHasPlaceholders(doc), false);
});

test("ids are sanitized and duplicate ids are made unique", () => {
  const doc = fullyPersonalized();
  doc.album.photos[0].id = "Our Photo!!";
  doc.album.photos[1].id = "our-photo";
  doc.album.photos[2].id = "our-photo";
  doc.reasons.items[0].id = "same";
  doc.reasons.items[1].id = "same";
  const result = validateContent(doc);
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.equal(result.content.album.photos[0].id, "our-photo");
  assert.equal(result.content.album.photos[1].id, "our-photo-2");
  assert.equal(result.content.album.photos[2].id, "our-photo-3");
  assert.notEqual(result.content.reasons.items[0].id, result.content.reasons.items[1].id);
});

test("validation rejects wrong dates, times and unsafe links", () => {
  const wrongDate = cloneDefault();
  wrongDate.site.anniversaryDate = "2026-12-19";
  assert.equal(validateContent(wrongDate).ok, false);

  const wrongZone = cloneDefault();
  wrongZone.site.timezone = "Europe/Paris";
  assert.equal(validateContent(wrongZone).ok, false);

  const badPhoto = cloneDefault();
  badPhoto.album.photos[0].src = "javascript:alert(1)";
  const badPhotoResult = validateContent(badPhoto);
  assert.equal(badPhotoResult.ok, false);
  if (!badPhotoResult.ok) assert.match(badPhotoResult.errors[0], /src/);

  const traversal = cloneDefault();
  traversal.album.photos[0].src = "/images/../secret.txt";
  assert.equal(validateContent(traversal).ok, false);

  const httpArtwork = cloneDefault();
  httpArtwork.music.songs[0].artwork = "http://example.com/art.png";
  assert.equal(validateContent(httpArtwork).ok, false);

  const badChat = cloneDefault();
  badChat.chats.shots[0].src = "javascript:alert(1)";
  const badChatResult = validateContent(badChat);
  assert.equal(badChatResult.ok, false);
  if (!badChatResult.ok) assert.match(badChatResult.errors[0], /src/);

  const traversalChat = cloneDefault();
  traversalChat.chats.shots[0].src = "/images/../secret.txt";
  assert.equal(validateContent(traversalChat).ok, false);

  const badFirstPhoto = cloneDefault();
  badFirstPhoto.firsts.items[0].photo.src = "javascript:alert(1)";
  const badFirstPhotoResult = validateContent(badFirstPhoto);
  assert.equal(badFirstPhotoResult.ok, false);
  if (!badFirstPhotoResult.ok) assert.match(badFirstPhotoResult.errors[0], /photo\.src/);

  const badBeginningPhoto = cloneDefault();
  badBeginningPhoto.beginning.photos[0].src = "/images/../secret.txt";
  assert.equal(validateContent(badBeginningPhoto).ok, false);
});

test("validation enforces limits and required fields with readable errors", () => {
  const empty = cloneDefault();
  empty.letter.paragraphs = [];
  const emptyResult = validateContent(empty);
  assert.equal(emptyResult.ok, false);
  if (!emptyResult.ok) assert.match(emptyResult.errors[0], /paragraphs/);

  const tooMany = cloneDefault();
  tooMany.album.photos = Array.from({ length: 21 }, (_, index) => ({
    ...tooMany.album.photos[0],
    id: `p-${index}`,
  }));
  const tooManyResult = validateContent(tooMany);
  assert.equal(tooManyResult.ok, false);
  if (!tooManyResult.ok) assert.match(tooManyResult.errors[0], /at most 20/);

  const tooManyChats = cloneDefault();
  tooManyChats.chats.shots = Array.from({ length: 7 }, (_, index) => ({
    ...tooManyChats.chats.shots[0],
    id: `chat-${index}`,
  }));
  const tooManyChatsResult = validateContent(tooManyChats);
  assert.equal(tooManyChatsResult.ok, false);
  if (!tooManyChatsResult.ok) assert.match(tooManyChatsResult.errors[0], /at most 6/);

  const noChats = cloneDefault();
  noChats.chats.shots = [];
  assert.equal(validateContent(noChats).ok, false);

  const badCountdown = cloneDefault();
  badCountdown.hero.afterMessage = "";
  assert.equal(validateContent(badCountdown).ok, false);

  const badIcon = cloneDefault();
  (badIcon.timeline.milestones[0] as { icon: string }).icon = "dragon";
  assert.equal(validateContent(badIcon).ok, false);

  assert.equal(validateContent(null).ok, false);
  assert.equal(validateContent({ version: 2 }).ok, false);
});

test("recomputePlaceholders is pure and does not mutate its input", () => {
  const doc = fullyPersonalized();
  const before = doc.album.photos[0].placeholder;
  doc.album.photos[0].caption = "[Draft caption]";
  const updated = recomputePlaceholders(doc);
  assert.equal(updated.album.photos[0].placeholder, true);
  assert.equal(updated.album.placeholder, true);
  assert.equal(doc.album.photos[0].placeholder, before);
});

const PASSWORD = "a-long-test-password-for-cookies";

test("password verification accepts only the exact password", async () => {
  assert.equal(await verifyPassword(PASSWORD, PASSWORD), true);
  assert.equal(await verifyPassword("wrong password", PASSWORD), false);
  assert.equal(await verifyPassword("", PASSWORD), false);
  assert.equal(await verifyPassword(PASSWORD, ""), false);
  assert.equal(await verifyPassword(PASSWORD, `${PASSWORD} `), false);
});

test("session tokens verify, expire, reject tampering and reject wrong passwords", async () => {
  const now = 1_800_000_000;
  const token = await createSessionToken(PASSWORD, now, SESSION_TTL_SECONDS);
  assert.equal(token.startsWith("v1."), true);

  const valid = await verifySessionToken(token, PASSWORD, now + 10);
  assert.deepEqual(valid, { expiresAt: now + SESSION_TTL_SECONDS });
  assert.equal(await verifySessionToken(token, PASSWORD, now + SESSION_TTL_SECONDS), null);
  assert.equal(await verifySessionToken(token, "other-password", now + 10), null);
  assert.equal(await verifySessionToken(`${token}x`, PASSWORD, now + 10), null);
  assert.equal(await verifySessionToken(token.replace("v1.", "v2."), PASSWORD, now + 10), null);
  assert.equal(await verifySessionToken(undefined, PASSWORD, now + 10), null);
  assert.equal(await verifySessionToken(token, undefined, now + 10), null);
  assert.equal(await verifySessionToken("garbage", PASSWORD, now + 10), null);

  // A token claiming an unreasonably long lifetime is rejected.
  const longLived = await createSessionToken(PASSWORD, now, SESSION_TTL_SECONDS * 10);
  assert.equal(await verifySessionToken(longLived, PASSWORD, now), null);

  // Two tokens for the same second are different because of the random nonce.
  const second = await createSessionToken(PASSWORD, now, SESSION_TTL_SECONDS);
  assert.notEqual(token, second);
});

test("cookie helpers read the admin cookie safely", async () => {
  const parsed = parseCookieHeader("theme=dark; anniversary_admin=abc%2Edef; other=1");
  assert.equal(parsed.theme, "dark");
  assert.equal(parsed.anniversary_admin, "abc.def");
  assert.equal(getAdminTokenFromCookieHeader("a=1; anniversary_admin=token-value"), "token-value");
  assert.equal(getAdminTokenFromCookieHeader(null), undefined);
  assert.deepEqual(parseCookieHeader("broken; =nothing; ok=1"), { ok: "1" });

  const now = Math.floor(Date.now() / 1000);
  const token = await createSessionToken(PASSWORD, now, SESSION_TTL_SECONDS);
  const request = new Request("https://example.com/api/admin/content", {
    headers: { cookie: `theme=dark; ${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}` },
  });
  const session = await getSessionFromRequest(request, PASSWORD);
  assert.equal(session.authenticated, true);
  assert.equal(session.expiresAt, now + SESSION_TTL_SECONDS);

  const wrong = await getSessionFromRequest(request, "nope");
  assert.equal(wrong.authenticated, false);

  const anonymous = await getSessionFromRequest(
    new Request("https://example.com/api/admin/content"),
    PASSWORD,
  );
  assert.equal(anonymous.authenticated, false);
});

test("CSRF guard accepts same-origin requests and blocks cross-origin or ambiguous ones", () => {
  const same = new Request("https://example.com/api/admin/content", {
    method: "PUT",
    headers: { origin: "https://example.com" },
  });
  assert.equal(isSameOriginRequest(same), true);

  const cross = new Request("https://example.com/api/admin/content", {
    method: "PUT",
    headers: { origin: "https://evil.example" },
  });
  assert.equal(isSameOriginRequest(cross), false);

  const sameSiteHeader = new Request("https://example.com/api/admin/content", {
    method: "PUT",
    headers: { "sec-fetch-site": "same-origin" },
  });
  assert.equal(isSameOriginRequest(sameSiteHeader), true);

  const crossSiteHeader = new Request("https://example.com/api/admin/content", {
    method: "PUT",
    headers: { origin: "https://example.com", "sec-fetch-site": "cross-site" },
  });
  // The Origin header is authoritative when present; browsers send both for cross-site requests.
  assert.equal(isSameOriginRequest(crossSiteHeader), true);

  const nothing = new Request("https://example.com/api/admin/content", { method: "PUT" });
  assert.equal(isSameOriginRequest(nothing), false);

  const httpOrigin = new Request("https://example.com/api/admin/content", {
    method: "PUT",
    headers: { origin: "http://example.com" },
  });
  assert.equal(isSameOriginRequest(httpOrigin), false);

  // A local preview can expose 127.0.0.1 while the framework reports localhost.
  const localHostMismatch = new Request("http://localhost:3000/api/admin/content", {
    method: "PUT",
    headers: { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000" },
  });
  assert.equal(isSameOriginRequest(localHostMismatch), true);

  const wrongHost = new Request("https://example.com/api/admin/content", {
    method: "PUT",
    headers: { origin: "https://evil.example", host: "example.com" },
  });
  assert.equal(isSameOriginRequest(wrongHost), false);

  // Behind a proxy, the public origin can come from Host and X-Forwarded-Proto.
  const proxied = new Request("http://internal:3000/api/admin/content", {
    method: "PUT",
    headers: { origin: "https://example.com", host: "example.com", "x-forwarded-proto": "https" },
  });
  assert.equal(isSameOriginRequest(proxied), true);
});
