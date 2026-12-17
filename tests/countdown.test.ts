import test from "node:test";
import assert from "node:assert/strict";
import {
  ANNIVERSARY_DATE,
  ANNIVERSARY_TIMEZONE,
  formatClock,
  getCountdown,
  getHcmDayBounds,
  pad2,
  parseDateISO,
} from "../lib/countdown";

const START = Date.UTC(2026, 11, 17, 17, 0, 0); // 2026-12-18 00:00 in Ho Chi Minh City (UTC+7)
const END = Date.UTC(2026, 11, 18, 17, 0, 0); //   2026-12-19 00:00 in Ho Chi Minh City
const DAY = 24 * 60 * 60 * 1000;

test("anniversary constants are fixed to 18.12.2026 in Vietnam time", () => {
  assert.equal(ANNIVERSARY_DATE, "2026-12-18");
  assert.equal(ANNIVERSARY_TIMEZONE, "Asia/Ho_Chi_Minh");
  const bounds = getHcmDayBounds(ANNIVERSARY_DATE);
  assert.equal(bounds.startMs, START);
  assert.equal(bounds.endMs, END);
  assert.equal(bounds.endMs - bounds.startMs, DAY);
  assert.equal(new Date(bounds.startMs).toISOString(), "2026-12-17T17:00:00.000Z");
  assert.equal(new Date(bounds.endMs).toISOString(), "2026-12-18T17:00:00.000Z");
});

test("before the day shows remaining days, hours, minutes and seconds", () => {
  // 2026-12-15 12:00 UTC = 2026-12-15 19:00 HCM, two days and five hours before the start.
  const state = getCountdown(Date.UTC(2026, 11, 15, 12, 0, 0));
  assert.equal(state.phase, "before");
  assert.equal(state.days, 2);
  assert.equal(state.hours, 5);
  assert.equal(state.minutes, 0);
  assert.equal(state.seconds, 0);
  assert.equal(state.totalMs, START - Date.UTC(2026, 11, 15, 12, 0, 0));
  assert.equal(state.isNonNegative, true);
  assert.equal(state.msLeftInDay, 0);
});

test("one millisecond before the start is still the before phase and non-negative", () => {
  const state = getCountdown(START - 1);
  assert.equal(state.phase, "before");
  assert.equal(state.totalMs, 1);
  assert.ok(state.days >= 0 && state.hours >= 0 && state.minutes >= 0 && state.seconds >= 0);
});

test("exactly at midnight in Ho Chi Minh City is the during phase", () => {
  const state = getCountdown(new Date(START));
  assert.equal(state.phase, "during");
  assert.deepEqual([state.days, state.hours, state.minutes, state.seconds], [0, 0, 0, 0]);
  assert.equal(state.totalMs, 0);
  assert.equal(state.msLeftInDay, DAY);
  assert.equal(state.isNonNegative, true);
});

test("during the anniversary day keeps digits at zero and never goes negative", () => {
  // 20:00 HCM on Dec 18 = 13:00 UTC.
  const state = getCountdown(Date.UTC(2026, 11, 18, 13, 0, 0));
  assert.equal(state.phase, "during");
  assert.deepEqual([state.days, state.hours, state.minutes, state.seconds], [0, 0, 0, 0]);
  assert.equal(state.totalMs, 0);
  assert.equal(state.msLeftInDay, 4 * 60 * 60 * 1000);
  assert.ok(state.msLeftInDay > 0);
  assert.equal(state.isNonNegative, true);
});

test("one millisecond before the end is still the during phase", () => {
  const state = getCountdown(END - 1);
  assert.equal(state.phase, "during");
  assert.equal(state.msLeftInDay, 1);
  assert.equal(state.totalMs, 0);
});

test("exactly at the end of the day switches to after and counts from the day's start", () => {
  const state = getCountdown(END);
  assert.equal(state.phase, "after");
  assert.deepEqual([state.days, state.hours, state.minutes, state.seconds], [1, 0, 0, 0]);
  assert.equal(state.totalMs, DAY);
  assert.equal(state.isNonNegative, true);
});

test("after the day counts up from the start of the anniversary day", () => {
  const oneSecondAfterEnd = getCountdown(END + 1000);
  assert.equal(oneSecondAfterEnd.phase, "after");
  assert.equal(oneSecondAfterEnd.days, 1);
  assert.equal(oneSecondAfterEnd.hours, 0);
  assert.equal(oneSecondAfterEnd.minutes, 0);
  assert.equal(oneSecondAfterEnd.seconds, 1);
  assert.equal(oneSecondAfterEnd.totalMs, DAY + 1000);

  // 2026-12-20 00:00 HCM = 2026-12-19 17:00 UTC.
  const twoDays = getCountdown(Date.UTC(2026, 11, 19, 17, 0, 0));
  assert.equal(twoDays.phase, "after");
  assert.equal(twoDays.days, 2);
  assert.equal(twoDays.hours, 0);
  assert.equal(twoDays.minutes, 0);
  assert.equal(twoDays.seconds, 0);
});

test("no sampled timestamp from 2025 through 2028 produces a negative value", () => {
  const from = Date.UTC(2025, 0, 1);
  const to = Date.UTC(2028, 0, 1);
  const step = 7.5 * 60 * 60 * 1000;
  for (let now = from; now <= to; now += step) {
    const state = getCountdown(now);
    assert.ok(state.days >= 0, `days negative at ${now}`);
    assert.ok(state.hours >= 0 && state.hours < 24, `hours invalid at ${now}`);
    assert.ok(state.minutes >= 0 && state.minutes < 60, `minutes invalid at ${now}`);
    assert.ok(state.seconds >= 0 && state.seconds < 60, `seconds invalid at ${now}`);
    assert.ok(state.totalMs >= 0, `totalMs negative at ${now}`);
    assert.ok(state.msLeftInDay >= 0, `msLeftInDay negative at ${now}`);
    assert.equal(state.isNonNegative, true);
    assert.ok(["before", "during", "after"].includes(state.phase));
  }
});

test("date parsing rejects impossible or malformed dates and bad timestamps", () => {
  assert.deepEqual(parseDateISO("2026-12-18"), { year: 2026, month: 12, day: 18 });
  assert.throws(() => parseDateISO("18-12-2026"));
  assert.throws(() => parseDateISO("2026-02-30"));
  assert.throws(() => parseDateISO("2026-13-01"));
  assert.throws(() => getHcmDayBounds("2026-11-31"));
  assert.throws(() => getCountdown(Number.NaN));
});

test("display helpers pad numbers and format clock times safely", () => {
  assert.equal(pad2(0), "00");
  assert.equal(pad2(7), "07");
  assert.equal(pad2(123), "123");
  assert.equal(pad2(-5), "00");
  assert.equal(formatClock(0), "0:00");
  assert.equal(formatClock(9), "0:09");
  assert.equal(formatClock(28), "0:28");
  assert.equal(formatClock(75.9), "1:15");
  assert.equal(formatClock(Number.NaN), "0:00");
  assert.equal(formatClock(-3), "0:00");
});
