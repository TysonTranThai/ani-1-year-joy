import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildStorybook, getStorybook, readingDurationMs } from "../lib/storybook";

const PUBLIC_DIR = path.join(process.cwd(), "public");

function publicFile(webPath: string): string {
  return path.join(PUBLIC_DIR, webPath.replace(/^\//, ""));
}

test("storybook cover has the title, subtitle, dedication and date", () => {
  const book = getStorybook();
  assert.equal(book.cover.title, "Our Little Story");
  assert.equal(book.cover.subtitle, "Just us, and the things I remember.");
  assert.equal(book.cover.dedication, "For Joy.");
  assert.equal(book.cover.date, "18 December 2026");
  assert.equal(book.cover.openLabel, "Open it");
  assert.equal(book.cover.kicker, "I made this for you");
  assert.equal(book.cover.footnote, "From Tyson · 18.12.2026");
});

test("storybook is a natural sequence of memory pages, not numbered chapters", () => {
  const book = getStorybook();
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "storybook.json"), "utf8");
  assert.equal(/chapter/i.test(raw), false, "storybook must not contain chapter numbering or titles");
  assert.equal("chapters" in book, false);
  assert.equal(book.pages.length, 19);
  assert.equal(book.pages.filter((page) => page.isFinale).length, 1);
  assert.equal(book.pages[book.pages.length - 1].isFinale, true);
  assert.equal(new Set(book.pages.map((page) => page.id)).size, book.pages.length);

  const layouts = new Set(book.pages.map((page) => page.layout));
  for (const layout of ["title", "intro", "portrait", "letter-photos", "chat", "letter", "duo", "trio", "moodboard", "keepsakes", "strips", "finale"]) {
    assert.equal(layouts.has(layout as never), true, `missing layout ${layout}`);
  }

  const photoOnly = book.pages.filter(
    (page) => !page.isFinale && page.photos.length > 0 && page.text.length === 0 && !page.note,
  );
  assert.ok(photoOnly.length >= 2, "some pages should be photographs only, with no text or note");
  const storyPages = book.pages.filter((page) => page.text.length > 0);
  assert.ok(storyPages.length >= 6, "some pages should tell the story in words");

  const allPhotos = book.pages.flatMap((page) => page.photos);
  assert.equal(allPhotos.some((photo) => photo.caption), false, "photographs should not have comments printed under them");
  for (const page of book.pages) {
    if (page.note) {
      assert.ok(page.note.length <= 90, `${page.id}: note should stay short and natural`);
    }
  }

  const dated = book.pages.filter((page) => page.date).map((page) => page.id);
  assert.deepEqual(dated, ["title", "the-fair", "five-days", "first-date", "finale"]);
});

test("every storybook photo exists and every joy image appears exactly once", () => {
  const book = getStorybook();
  const used: string[] = [];
  for (const page of book.pages) {
    for (const photo of page.photos) {
      assert.equal(photo.src.startsWith("/images/joy/"), true, `unexpected photo path ${photo.src}`);
      assert.equal(fs.existsSync(publicFile(photo.src)), true, `missing photo ${photo.src}`);
      assert.ok(photo.alt.length > 8, `photo needs alt text: ${photo.src}`);
      used.push(photo.src);
    }
  }
  assert.equal(new Set(used).size, used.length, "no photograph should be used twice");
  const allJoyImages = fs
    .readdirSync(path.join(PUBLIC_DIR, "images", "joy"))
    .filter((name) => name.endsWith(".webp"))
    .map((name) => `/images/joy/${name}`)
    .sort();
  assert.equal(allJoyImages.length, 30);
  assert.deepEqual([...used].sort(), allJoyImages);
});

test("chat pages use the two real screenshots and the real messages", () => {
  const book = getStorybook();
  const chatPages = book.pages.filter((page) => page.layout === "chat");
  assert.equal(chatPages.length, 2);
  assert.equal(chatPages[0].photos[0].src, "/images/joy/chat-first-hello.webp");
  assert.equal(chatPages[1].photos[0].src, "/images/joy/chat-still-texting.webp");
  const messages = chatPages.flatMap((page) => (page.bubbles ?? []).map((bubble) => bubble.text));
  assert.equal(messages.includes("Chị có ny chưa"), true);
  assert.equal(messages.includes("Thế cho e xin lm quen đc hong ạ"), true);
  assert.equal(messages.includes("Haha thanks em nhaaa"), true);
  assert.equal(messages.some((message) => message.includes("Em có sợ lớn quá hong z")), true);
  assert.equal(chatPages.every((page) => (page.bubbles ?? []).length >= 6), true);
});

test("storybook uses the real details of our story", () => {
  const book = getStorybook();
  const allText = [
    ...book.pages.flatMap((page) => [page.title ?? "", page.date ?? "", ...page.text, page.note ?? ""]),
    book.finale.title,
    book.finale.date,
    ...book.finale.text,
    book.finale.finalLine,
  ].join(" ");
  assert.match(allText, /Christmas fair/);
  assert.match(allText, /Apollo/);
  assert.match(allText, /volunteering at my school/);
  assert.match(allText, /lunch/);
  assert.match(allText, /Instagram/);
  assert.match(allText, /really cute/);
  assert.match(allText, /swapped Instagram accounts/);
  assert.match(allText, /Five days after we met, I told you I liked you\./);
  assert.match(allText, /first date/);
  assert.match(allText, /first hug was shy/);
  assert.match(allText, /And warm/);
  assert.match(allText, /first kiss was shy too/);
  assert.match(allText, /December 18, 2025/);
  assert.match(allText, /December 19, 2025/);
  for (const phrase of [/sleepover/i, /korea/i, /secretly came over/i, /parents were/i]) {
    assert.equal(phrase.test(allText), false, `storybook should not mention ${phrase}`);
  }
});

test("first date and first hug and kiss pages state only the facts and do not use unrelated photos", () => {
  const book = getStorybook();
  const byId = (id: string) => {
    const page = book.pages.find((item) => item.id === id);
    assert.ok(page, `missing page ${id}`);
    return page;
  };
  const firstDate = byId("first-date");
  assert.equal(firstDate.date, "December 19, 2025");
  assert.deepEqual(firstDate.text, ["We went on our first date together."]);
  assert.equal(firstDate.note ?? "", "");
  assert.equal(firstDate.photos.length, 0, "café photos are not first date photos");

  const shyFirsts = byId("shy-firsts");
  assert.deepEqual(shyFirsts.text, ["Our first hug was shy. And warm.", "Our first kiss was shy too."]);
  assert.equal(shyFirsts.note ?? "", "");
  assert.equal(shyFirsts.photos.length, 0, "photo booth photos are not first hug or first kiss photos");

  assert.equal(
    book.pages.some((page) => page.id === "secret-sleepover"),
    false,
    "the sleepover page should be removed",
  );

  const raw = fs.readFileSync(path.join(process.cwd(), "content", "storybook.json"), "utf8").toLowerCase();
  for (const phrase of [
    "very next day",
    "didn't want to wait",
    "first of a lot more days",
    "awkward at the start",
    "we got there eventually",
  ]) {
    assert.equal(raw.includes(phrase), false, `storybook should not invent "${phrase}"`);
  }

  for (const id of ["cafe-days", "photo-booth-hugs"]) {
    const page = byId(id);
    assert.equal(Boolean(page.date), false, `${id}: no invented date`);
    assert.equal(Boolean(page.note), false, `${id}: no invented caption`);
    assert.equal(page.text.length, 0, `${id}: should be a picture-only page`);
  }
});

test("storybook pages keep memories only, without invented commentary", () => {
  const book = getStorybook();
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "storybook.json"), "utf8").toLowerCase();
  const invented = [
    "i'm not great at saying this kind of thing out loud",
    "glad i didn't chicken out",
    "took me long enough to walk over",
    "i really went straight to the point",
    "i'd do it all again",
    "don't tell my parents",
    "we clean up okay",
    "we take photos very seriously",
    "my camera roll is mostly your face",
    "okay, my turn",
    "our little bears and that print",
    "best lunch break i've ever had",
    "sleepover",
    "korea",
    "secretly came over",
    "parents were in korea",
    "the night you came over",
    "favorite memory",
  ];
  for (const phrase of invented) {
    assert.equal(raw.includes(phrase), false, `storybook should not contain invented commentary: "${phrase}"`);
  }

  const notes = book.pages.filter((page) => !page.isFinale && page.note).map((page) => `${page.id}:${page.note}`);
  assert.deepEqual(notes, ["title:For Joy."], "only the title keeps a dedication note");

  const pictureOnly = [
    "dressed-up",
    "car-hands",
    "playful-us",
    "closeups",
    "little-hellos",
    "little-things",
    "photo-booth-days",
    "cafe-days",
    "photo-booth-hugs",
  ];
  for (const id of pictureOnly) {
    const page = book.pages.find((item) => item.id === id);
    assert.ok(page, `missing page ${id}`);
    assert.equal(page.photos.length > 0, true, `${id}: keeps its photos`);
    assert.equal(page.text.length, 0, `${id}: should not add story text`);
    assert.equal(Boolean(page.note), false, `${id}: should not add a commentary note`);
  }
});

test("finale has the anniversary title, date and heartfelt message", () => {
  const book = getStorybook();
  assert.equal(book.finale.title, "One year with you");
  assert.equal(book.finale.date, "December 18, 2026");
  assert.ok(book.finale.text.length >= 3);
  assert.match(book.finale.finalLine, /Happy anniversary, Joy\. I love you\./);
  assert.equal(book.finale.signature, "Tyson");
  const finaleText = book.finale.text.join(" ");
  assert.match(finaleText, /glad I walked over to you/);
  assert.match(finaleText, /Thank you for this whole year/);
  assert.match(finaleText, /excited for everything after this/);
  assert.equal(book.finale.nextLabel, "Watch our videos");
  const finalePage = book.pages[book.pages.length - 1];
  assert.equal(finalePage.photos.length, 0, "finale should not repeat photographs");
});

test("all seven real videos and their posters are included and exist", () => {
  const book = getStorybook();
  assert.equal(book.videos.items.length, 7);
  const mp4s = fs
    .readdirSync(path.join(PUBLIC_DIR, "videos"))
    .filter((name) => name.endsWith(".mp4"))
    .map((name) => `/videos/${name}`)
    .sort();
  const listed = book.videos.items.map((video) => video.src).sort();
  assert.deepEqual(listed, mp4s);
  for (const video of book.videos.items) {
    assert.equal(fs.existsSync(publicFile(video.src)), true, `missing video ${video.src}`);
    assert.equal(fs.existsSync(publicFile(video.poster)), true, `missing poster ${video.poster}`);
    assert.ok(video.title.length > 2);
    assert.ok(video.caption.length > 5);
    assert.match(video.duration, /^\d+:\d{2}$/);
  }
});

test("ending offers only Open the scrapbook and Replay our story", () => {
  const book = getStorybook();
  assert.equal(book.ending.exploreLabel, "Open the scrapbook");
  assert.equal(book.ending.replayLabel, "Replay our story");
  const ending = book.ending as unknown as Record<string, unknown>;
  assert.equal("songsUrl" in ending, false);
  assert.equal("songsLabel" in ending, false);
  const data = book as unknown as Record<string, unknown>;
  assert.equal("music" in data, false, "the storybook shares the site soundtrack instead of a local audio file");
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "storybook.json"), "utf8");
  assert.equal(/sample-melody|\.m4a|\.mp3|\.wav/i.test(raw), false);
});

test("reading durations are comfortable and bounded", () => {
  const book = getStorybook();
  for (const page of book.pages) {
    if (page.isFinale) {
      assert.equal(page.durationMs, 22000);
    } else if (page.layout === "chat") {
      assert.equal(page.durationMs, 17000);
    } else if (page.layout === "letter") {
      assert.equal(page.durationMs, 13000);
    } else {
      assert.ok(page.durationMs >= 11000 && page.durationMs <= 16000, `${page.id}: ${page.durationMs}`);
    }
  }
  assert.equal(
    readingDurationMs({ id: "x", layout: "chat", title: "", text: [], photos: [] }),
    17000,
  );
  assert.ok(
    readingDurationMs({ id: "p", layout: "strips", text: [], photos: [] }) >= 11000,
    "photo-only pages should stay long enough to look at",
  );
});

test("storybook content has no leftover draft placeholders", () => {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "storybook.json"), "utf8");
  assert.equal(/\[[A-Z][^\]]*\]/.test(raw), false);
  assert.equal(raw.includes("placeholder"), false);
});

test("storybook copy stays natural and avoids artificial romantic lines", () => {
  const storyDir = path.join(process.cwd(), "components", "storybook");
  const componentCopy = fs
    .readdirSync(storyDir)
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => fs.readFileSync(path.join(storyDir, name), "utf8"))
    .join("\n");
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "storybook.json"), "utf8");
  const copy = `${raw}\n${componentCopy}`.toLowerCase();
  const banned = [
    "a story about you and me",
    "every page is something i never want to forget",
    "the best hello of my life",
    "the beginning of forever",
    "you changed my world",
    "a beautiful journey of love",
    "our love story began",
    "not a perfect version, just the real one",
    "i still remember",
    "little did i know",
    "and just like that",
    "if only i knew",
    "forever and always",
    "sealed with love",
    "made with love",
    "with all my love",
    "yours, always",
    "once upon a time",
    "a little storybook for you",
  ];
  for (const phrase of banned) {
    assert.equal(copy.includes(phrase), false, `storybook copy should not use "${phrase}"`);
  }
  assert.equal(raw.includes("—"), false, "storybook copy should avoid em dashes");
});

test("buildStorybook attaches reading order, timing and finale flags", () => {
  const book = getStorybook();
  const storyPages = book.pages.filter((page) => !page.isFinale);
  const rebuilt = buildStorybook({ ...book, pages: storyPages });
  assert.equal(rebuilt.pages.length, book.pages.length);
  rebuilt.pages.forEach((page, index) => {
    assert.equal(page.index, index);
    assert.ok(page.durationMs >= 11000);
  });
  assert.equal(rebuilt.pages[rebuilt.pages.length - 1].isFinale, true);
  assert.equal(rebuilt.pages[rebuilt.pages.length - 1].layout, "finale");
});
