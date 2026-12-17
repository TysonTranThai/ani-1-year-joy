import { ANNIVERSARY_DATE, getHcmDayBounds } from "./countdown";

/** The little code Joy can guess before the countdown ends: the day we met, day then month. */
export const UNLOCK_CODE = "1312";
export const UNLOCK_COOKIE = "joy_unlocked_v1";
export const UNLOCK_STORAGE_KEY = "joy-unlocked-v1";

export const UNLOCK_HINT =
  "Only the two of us know this one: remember our first hello at the Christmas fair? Put that day, then that month, into digits. No year, no slash.";

export type UnlockSource = "code" | "time" | "remembered";

export interface UnlockCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isUnlocked: boolean;
}

/** Exact unlock moment: 00:00 on 18 December 2026 in Vietnam time (UTC+7). */
export function getUnlockAtMs(dateISO: string = ANNIVERSARY_DATE): number {
  return getHcmDayBounds(dateISO).startMs;
}

export function isUnlockTime(
  now: number | Date = Date.now(),
  dateISO: string = ANNIVERSARY_DATE,
): boolean {
  const nowMs = now instanceof Date ? now.getTime() : now;
  if (!Number.isFinite(nowMs)) return false;
  return nowMs >= getUnlockAtMs(dateISO);
}

/** Keep only digits and at most four of them, for the code field. */
export function normalizeUnlockInput(value: string): string {
  return value.replace(/\D+/g, "").slice(0, 4);
}

/** Accept the code with or without spaces or slashes, for example "1312" or "13/12". */
export function isUnlockCode(value: string): boolean {
  return value.replace(/\D+/g, "") === UNLOCK_CODE;
}

export function getUnlockCountdown(
  now: number | Date = Date.now(),
  dateISO: string = ANNIVERSARY_DATE,
): UnlockCountdown {
  const nowMs = now instanceof Date ? now.getTime() : now;
  if (!Number.isFinite(nowMs)) {
    throw new Error("Invalid timestamp for unlock countdown.");
  }
  const remaining = Math.max(0, getUnlockAtMs(dateISO) - nowMs);
  const totalSeconds = Math.ceil(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs: remaining,
    isUnlocked: remaining <= 0,
  };
}

