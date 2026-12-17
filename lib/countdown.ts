export const ANNIVERSARY_DATE = "2026-12-18";
export const ANNIVERSARY_TIMEZONE = "Asia/Ho_Chi_Minh";

/** Vietnam has no daylight saving time, so Asia/Ho_Chi_Minh is always UTC+7. */
const HCM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type CountdownPhase = "before" | "during" | "after";

export interface CountdownState {
  phase: CountdownPhase;
  dateISO: string;
  timezone: string;
  /** Whole days in the displayed value. Always zero or positive. */
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True for all three phases: values are clamped at zero and never negative. */
  isNonNegative: boolean;
  /** Milliseconds represented by the displayed value. */
  totalMs: number;
  /** Whole seconds represented by the displayed value. */
  totalSeconds: number;
  /** Start of the anniversary day in Ho Chi Minh City, as UTC milliseconds. */
  startMs: number;
  /** End of the anniversary day in Ho Chi Minh City, as UTC milliseconds. */
  endMs: number;
  /** Remaining milliseconds in the celebration day. Only positive in "during". */
  msLeftInDay: number;
}

export interface HcmDayBounds {
  startMs: number;
  endMs: number;
}

/** Parse a YYYY-MM-DD calendar date into a real calendar day. */
export function parseDateISO(dateISO: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateISO);
  if (!match) {
    throw new Error(`Invalid date format: "${dateISO}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: "${dateISO}".`);
  }
  return { year, month, day };
}

/**
 * Return the UTC boundaries of a calendar day in Asia/Ho_Chi_Minh.
 * 2026-12-18 starts at 2026-12-17T17:00:00.000Z and ends at 2026-12-18T17:00:00.000Z.
 */
export function getHcmDayBounds(dateISO: string): HcmDayBounds {
  const { year, month, day } = parseDateISO(dateISO);
  const startMs = Date.UTC(year, month - 1, day) - HCM_OFFSET_MS;
  return { startMs, endMs: startMs + DAY_MS };
}

function splitDuration(totalMs: number): Pick<CountdownState, "days" | "hours" | "minutes" | "seconds"> {
  const safeMs = Math.max(0, Math.floor(totalMs));
  const totalSeconds = Math.floor(safeMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/**
 * Compute the countdown state for any instant.
 *
 * - before the start of Dec 18, 2026 in HCM: time remaining until the day starts.
 * - during Dec 18, 2026 in HCM: celebration state, all displayed digits are 00.
 * - after the end of Dec 18, 2026 in HCM: time since the anniversary day started.
 *
 * No phase can ever produce negative values.
 */
export function getCountdown(
  now: number | Date = Date.now(),
  dateISO: string = ANNIVERSARY_DATE,
): CountdownState {
  const nowMs = now instanceof Date ? now.getTime() : now;
  if (!Number.isFinite(nowMs)) {
    throw new Error("Invalid timestamp for countdown.");
  }
  const { startMs, endMs } = getHcmDayBounds(dateISO);
  const base = { dateISO, timezone: ANNIVERSARY_TIMEZONE, startMs, endMs };

  if (nowMs < startMs) {
    const remainingMs = startMs - nowMs;
    const parts = splitDuration(remainingMs);
    return {
      ...base,
      ...parts,
      phase: "before",
      isNonNegative: true,
      totalMs: remainingMs,
      totalSeconds: Math.floor(remainingMs / 1000),
      msLeftInDay: 0,
    };
  }

  if (nowMs < endMs) {
    return {
      ...base,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      phase: "during",
      isNonNegative: true,
      totalMs: 0,
      totalSeconds: 0,
      msLeftInDay: endMs - nowMs,
    };
  }

  const sinceMs = nowMs - startMs;
  const parts = splitDuration(sinceMs);
  return {
    ...base,
    ...parts,
    phase: "after",
    isNonNegative: true,
    totalMs: sinceMs,
    totalSeconds: Math.floor(sinceMs / 1000),
    msLeftInDay: 0,
  };
}

/** Two-digit display string. */
export function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0");
}

/** Format seconds as m:ss for the music player. */
export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}
