import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pad2 } from "../lib/countdown";
import {
  getUnlockAtMs,
  getUnlockCountdown,
  isUnlockCode,
  isUnlockTime,
  normalizeUnlockInput,
  UNLOCK_CODE,
  UNLOCK_COOKIE,
  UNLOCK_HINT,
  UNLOCK_STORAGE_KEY,
} from "../lib/unlock";

const ROOT = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf8");

// 00:00 on 18 December 2026 in Vietnam (UTC+7) is 17:00 UTC on 17 December 2026.
const UNLOCK_START = Date.UTC(2026, 11, 17, 17, 0, 0);
const DAY = 24 * 60 * 60 * 1000;

test("the gate unlocks at exactly 00:00 on 18.12.2026 in Vietnam time", () => {
  assert.equal(getUnlockAtMs(), UNLOCK_START);
  assert.equal(new Date(getUnlockAtMs()).toISOString(), "2026-12-17T17:00:00.000Z");
  assert.equal(isUnlockTime(UNLOCK_START - 1), false);
  assert.equal(isUnlockTime(UNLOCK_START), true);
  assert.equal(isUnlockTime(UNLOCK_START + 1), true);
  assert.equal(isUnlockTime(new Date(UNLOCK_START)), true);
  assert.equal(isUnlockTime(new Date(UNLOCK_START - 1)), false);
  assert.equal(isUnlockTime(Number.NaN), false);
});

test("the gate countdown shows days, hours, minutes and seconds until midnight", () => {
  // 2026-12-16 18:00:01 HCM = 11:00:01 UTC, 1 day 6 hours and 1 second before unlocking.
  const state = getUnlockCountdown(Date.UTC(2026, 11, 16, 11, 0, 1));
  assert.equal(state.isUnlocked, false);
  assert.equal(state.days, 1);
  assert.equal(state.hours, 5);
  assert.equal(state.minutes, 59);
  assert.equal(state.seconds, 59);
  assert.equal(state.totalMs, UNLOCK_START - Date.UTC(2026, 11, 16, 11, 0, 1));

  const twoDays = getUnlockCountdown(UNLOCK_START - 2 * DAY);
  assert.deepEqual([twoDays.days, twoDays.hours, twoDays.minutes, twoDays.seconds], [2, 0, 0, 0]);

  // One millisecond before midnight still shows one second and stays locked.
  const lastMs = getUnlockCountdown(UNLOCK_START - 1);
  assert.equal(lastMs.isUnlocked, false);
  assert.equal(lastMs.seconds, 1);
  assert.equal(lastMs.totalMs, 1);

  // Exactly at midnight it is unlocked and all digits are zero.
  const exact = getUnlockCountdown(UNLOCK_START);
  assert.equal(exact.isUnlocked, true);
  assert.equal(exact.totalMs, 0);
  assert.deepEqual([exact.days, exact.hours, exact.minutes, exact.seconds], [0, 0, 0, 0]);
  assert.deepEqual(
    [exact.days, exact.hours, exact.minutes, exact.seconds].map(pad2),
    ["00", "00", "00", "00"],
  );

  // After midnight it stays unlocked at zero.
  const after = getUnlockCountdown(UNLOCK_START + 5000);
  assert.equal(after.isUnlocked, true);
  assert.equal(after.totalMs, 0);
  assert.throws(() => getUnlockCountdown(Number.NaN));
});

test("the little code is 1312 and accepts day/month formatting", () => {
  assert.equal(UNLOCK_CODE, "1312");
  assert.equal(isUnlockCode("1312"), true);
  assert.equal(isUnlockCode(" 1312 "), true);
  assert.equal(isUnlockCode("13/12"), true);
  assert.equal(isUnlockCode("13 12"), true);
  assert.equal(isUnlockCode("131"), false);
  assert.equal(isUnlockCode("13120"), false);
  assert.equal(isUnlockCode("1231"), false);
  assert.equal(isUnlockCode(""), false);
  assert.equal(isUnlockCode("abcd"), false);

  assert.equal(normalizeUnlockInput("13/12"), "1312");
  assert.equal(normalizeUnlockInput(" 1 3 1 2 9 "), "1312");
  assert.equal(normalizeUnlockInput("abcd"), "");
});

test("there is one hard hint tied to our memory and it never states the code", () => {
  assert.equal(typeof UNLOCK_HINT, "string");
  assert.ok(UNLOCK_HINT.trim().length > 40);
  assert.equal(UNLOCK_HINT.includes(UNLOCK_CODE), false, "hint must not reveal the code");
  assert.equal(/\d/.test(UNLOCK_HINT), false, "hint must not contain digits");
  assert.match(UNLOCK_HINT, /two of us know/i);
  assert.match(UNLOCK_HINT, /first hello/i);
  assert.match(UNLOCK_HINT, /Christmas fair/i);
  assert.match(UNLOCK_HINT, /day, then that month/i);
  // No arithmetic clues that an AI could solve without knowing our date.
  assert.doesNotMatch(UNLOCK_HINT, /dozen|closes the year|four digits|one past|December/i);
});

test("the gate sits before the storybook and music, and unlocks by time or code", () => {
  const gate = read("components/UnlockGate.tsx");
  assert.match(gate, /getUnlockAtMs/);
  assert.match(gate, /getUnlockCountdown/);
  assert.match(gate, /isUnlockCode/);
  assert.match(gate, /normalizeUnlockInput/);
  assert.match(gate, /type="password"/);
  assert.match(gate, /inputMode="numeric"/);
  assert.match(gate, /normalizeUnlockInput\(event\.target\.value\)/);
  assert.match(gate, /\{UNLOCK_HINT\}/);
  assert.doesNotMatch(gate, /Another hint|unlock-more-hint|UNLOCK_HINTS|hintIndex/);
  assert.match(gate, /data-testid="unlock-gate"/);
  assert.match(gate, /data-testid="unlock-input"/);
  assert.match(gate, /data-testid="unlock-submit"/);
  assert.match(gate, /data-testid="unlock-hint"/);
  assert.match(gate, /window\.setTimeout\(tick, remaining \+ 20\)/);
  assert.match(gate, /finish\("time"\)/);
  assert.match(gate, /finish\("code"\)/);

  const shell = read("components/JournalShell.tsx");
  assert.match(shell, /import UnlockGate from "\.\/UnlockGate"/);
  assert.match(shell, /initiallyUnlocked = false/);
  assert.match(shell, /initiallyUnlocked\?: boolean/);
  assert.match(shell, /\{unlocked \? \(\s*\n\s*<ScrapbookMusicProvider storybookVisible=\{storybookVisible\}>/);
  assert.match(shell, /\{gateMounted \? <UnlockGate leaving=\{gateLeaving\} onUnlock=\{unlockExperience\} \/> : null\}/);
  assert.match(shell, /UNLOCK_COOKIE/);
  assert.match(shell, /UNLOCK_STORAGE_KEY/);
  assert.match(shell, /localStorage\.setItem\(UNLOCK_STORAGE_KEY, "1"\)/);
  assert.match(shell, /isUnlockTime\(Date\.now\(\)\)/);
  assert.match(shell, /useBodyScrollLock\(storybookVisible \|\| !unlocked \|\| gateLeaving\)/);

  const page = read("app/page.tsx");
  assert.equal(page.includes("next/headers"), false, "the static GitHub Pages build must not read request cookies");
  assert.match(page, /getDefaultContent/);
  assert.match(page, /initiallyUnlocked=\{false\}/);

  const layout = read("app/layout.tsx");
  assert.match(layout, /import "\.\/styles\/gate\.css"/);

  const css = read("app/styles/gate.css");
  assert.match(css, /\.unlock-gate\s*\{[\s\S]*z-index:\s*700/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
