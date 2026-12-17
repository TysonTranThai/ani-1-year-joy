import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { validateContent } from "../lib/schema";

const ROOT = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf8");

function guestSourceFiles(): string[] {
  const files: string[] = [];
  const collect = (dir: string, skipAdmin = false) => {
    for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (skipAdmin && entry.name === "admin") continue;
        collect(path.posix.join(dir, entry.name), skipAdmin);
        continue;
      }
      if (entry.name.endsWith(".tsx")) files.push(path.posix.join(dir, entry.name));
    }
  };
  collect("components", true);
  files.push("app/layout.tsx");
  return files;
}

test("scrapbook content uses Tyson's name and real facts", () => {
  const rawContent: unknown = JSON.parse(read("content/default-content.json"));
  const result = validateContent(rawContent);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const content = result.content;
  assert.equal(content.site.partnerName, "Joy");
  assert.equal(content.site.fromName, "Tyson");
  assert.equal(content.letter.signature, "");
  assert.equal(content.letter.ps, "");
  assert.equal(content.finale.signature, "Tyson");

  const expectedLetter =
    "Gửi người anh yêu nhất trên đời, Hong bít là thời gian qua với Dòi như nào chứ với a nó cứ như hôm qua á, a không biết là từ khi nào mà a thật sự biết yêu biết nhớ một người đến vậy. Lúc a với e mới quen biết nhau a là con người khác và e cũng thế, a từng là một thằng nhóc và e cx chỉ là một người đi ngang qua đời a thôi. Có thể hôm ấy nếu mà a hong có mạnh dạng kiếm e thì a đã bỏ lỡ em rồi. A chưa bao giờ yêu ai đến vậy và nó làm a khóc rất nhiều luôn khi mà a nghĩ tới ngày a được cưới Dòi vì ngày hôm ấy a biết là a đã chọn đúng người. A nghĩ là ani 1 năm thì lần này chỉ mới lần 2 a trải qua nhma có một cái gì đó bằng một cách nào đó lại làm a muốn làm lần này lần cuối và phải là lần thật đáng nhớ á. A thì hay có những tin nhắn mà gửi e mà làm Dòi cảm động hay vui lắm nên a nghĩ lần này nó sẽ khác vì a nghĩ là nếu mà a cứ nói những cái đó sẽ làm cho e chán :))) nhma dù tui biết bạn không chán nhma tui nghĩ nội dung ani 1 năm nên khác. Cảm ơn e đã chọn a, cảm ơn e vì tất cả, cảm ơn vì ngày hôm đó đã chọn a cảm ơn e vì ngày hôm đó đã không từ chối a cảm ơn e vì ngày hôm đó đã nói chuyện với a và cứu vớt một thằng bé mà tưởng là có lẽ nó chết thì mọi thứ sẽ kết thúc. A rất biết ơn Dòi vì a có thể tự tin nói là dù ngày hôm đó ai đến cx đc nhma khi e đến thì nó đã rất khác vì e giúp a tự tìm thấy lại chính bản thân mình và mọi thứ a có thể làm bây giờ sẽ không có nếu mà không có em đồng hành nên a mong a có thể đồng hành cùng e trong khoảng thời gian còn lại của đời a và e. A yêu vợ nhiều lắm á a cũng rất thw e và cảm ơn e mong là e sẽ tiếp tục ở bên tui và cái gì tệ nói sau là nhớ nghe lời tui á chứ ko tui quánh đít đó cứ thích cãi tui là nhiều nha :))) Yêu bạn Dòi nhiều lắm lun áaaaa!";
  const letterText = [content.letter.salutation, ...content.letter.paragraphs, content.letter.closing]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  assert.equal(letterText, expectedLetter, "the letter should match the exact Vietnamese text");
  assert.equal(content.letter.salutation, "Gửi người anh yêu nhất trên đời,");
  assert.equal(content.site.cover.footnote.includes("Tyson"), true);

  const copy = JSON.stringify(content);
  assert.match(copy, /Apollo/);
  assert.match(copy, /Instagram/);
  assert.match(copy, /December 18/);
  assert.match(copy, /December 19/);
  for (const phrase of ["Korea", "sleepover", "secretly came over", "parents were in Korea", "favorite memory", "the night you came over"]) {
    assert.equal(copy.toLowerCase().includes(phrase.toLowerCase()), false, `guest content should not mention "${phrase}"`);
  }
  assert.match(copy, /first hug/);
  assert.match(copy, /first kiss/);
  assert.equal(content.chats.shots.length, 2, "the two real chat screenshots stay in place");
  assert.equal(content.album.photos.length, 19, "all scrapbook photos stay in place");

  const milestone = (id: string) => content.timeline.milestones.find((item) => item.id === id)?.text;
  assert.equal(milestone("moment-4"), "We went on our first date together.");
  assert.equal(milestone("moment-5"), "It was really shy, but warm.");
  assert.equal(milestone("moment-6"), "It was shy too.");
});

test("all guest copy avoids artificial or generic romantic phrases", () => {
  const dataCopy = [
    "content/default-content.json",
    "content/storybook.json",
    "content/scrapbook-music.json",
    "lib/unlock.ts",
  ]
    .map(read)
    .join("\n");
  const componentCopy = guestSourceFiles()
    .map(read)
    .join("\n");
  const copy = `${dataCopy}\n${componentCopy}`.toLowerCase();

  const banned = [
    "a story about you and me",
    "every page was made for you",
    "every page is something i never want to forget",
    "the best hello of my life",
    "the beginning of forever",
    "you changed my world",
    "a beautiful journey of love",
    "our love story began",
    "not a perfect version",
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
    "handmade with love",
    "best enjoyed slowly",
    "from my heart to yours",
    "my dearest",
    "i would choose you all over again",
    "my favorite person",
    "you are my sunshine",
    "you are my everything",
    "meant to be",
    "soulmate",
    "chapter still unwritten",
    "every chapter still to come",
    "handmade pink scrapbook",
    "a little storybook for you",
    "my favorite thing to keep",
    "very next day",
    "didn't want to wait",
    "first of a lot more days",
    "awkward at the start",
    "we got there eventually",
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
    "secretly came over",
    "parents were in korea",
    "the night you came over",
    "one night only",
    "our secret sleepover",
    "favorite memory with you",
    "that secret sleepover",
    "cigarettes after sex",
  ];
  for (const phrase of banned) {
    assert.equal(copy.includes(phrase), false, `guest copy should not use "${phrase}"`);
  }

  assert.equal(dataCopy.includes("—"), false, "site copy should not use em dashes");
  assert.equal(/your love\b/i.test(dataCopy), false, "sign-offs should say Tyson, not Your love");
  assert.equal(/your boyfriend/i.test(dataCopy), false, "sign-offs should say Tyson");
});

test("photos have no comments printed under them", () => {
  const storybook = JSON.parse(read("content/storybook.json")) as {
    pages: { photos?: { caption?: string }[] }[];
  };
  const storyPhotos = storybook.pages.flatMap((page) => page.photos ?? []);
  assert.equal(storyPhotos.length, 30, "all storybook photos stay in place");
  assert.equal(storyPhotos.some((photo) => Boolean(photo.caption)), false, "storybook photos should not have captions");

  const beginning = read("components/BeginningSection.tsx");
  assert.equal(beginning.includes("<figcaption"), false, "early photos should not have comments below them");

  const firsts = read("components/FirstsSection.tsx");
  assert.equal(firsts.includes("<figcaption"), false, "firsts photos should not have comments below them");

  const storyPage = read("components/storybook/StoryPage.tsx");
  assert.equal(storyPage.includes("<figcaption"), false);
  assert.equal(storyPage.includes("story-phone-caption"), false);

  const chats = read("components/ChatsSection.tsx");
  assert.equal(chats.includes("chat-caption-hand"), false, "chat screenshots should not have comments below them");
});

test("interface labels are short, clear and match the sections", () => {
  const nav = read("components/SiteNav.tsx");
  assert.match(nav, /label: "Chats"/);
  assert.match(nav, /label: "Photos"/);
  assert.equal(/sleepover|night/i.test(nav), false, "navigation should not have a sleepover section");
  assert.equal(nav.includes("Texts"), false);

  const gate = read("components/UnlockGate.tsx");
  assert.match(gate, /I made you something/);
  assert.match(gate, /For Joy, from Tyson/);
  assert.equal(/all my love|Made with love/i.test(gate), false);

  const album = read("components/AlbumSection.tsx");
  assert.match(album, /photos.*in here/);
  assert.equal(album.includes("memories tucked inside"), false);

  const music = read("components/MusicSection.tsx");
  assert.equal(music.includes("Best enjoyed slowly"), false);
  assert.match(music, /The playlist/);

  const finale = read("components/FinaleSection.tsx");
  assert.match(finale, /Happy anniversary/);
});
