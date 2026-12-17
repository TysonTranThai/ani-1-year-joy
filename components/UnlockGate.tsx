"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { assetPath } from "@/lib/asset-path";
import { ANNIVERSARY_DATE, pad2 } from "@/lib/countdown";
import {
  getUnlockAtMs,
  getUnlockCountdown,
  isUnlockCode,
  normalizeUnlockInput,
  UNLOCK_HINT,
  type UnlockCountdown,
  type UnlockSource,
} from "@/lib/unlock";
import SeaLion from "./SeaLion";
import { HeartIcon, LockIcon, SparkleIcon } from "./icons";

interface UnlockGateProps {
  leaving?: boolean;
  onUnlock: (source: UnlockSource) => void;
}

const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
] as const;

export default function UnlockGate({ leaving = false, onUnlock }: UnlockGateProps) {
  const [countdown, setCountdown] = useState<UnlockCountdown | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [shaking, setShaking] = useState(false);
  const doneRef = useRef(false);

  const finish = useCallback(
    (source: UnlockSource) => {
      if (doneRef.current) return;
      doneRef.current = true;
      onUnlock(source);
    },
    [onUnlock],
  );

  // Tick every second and unlock by itself at exactly 00:00 on 18 December 2026 in Vietnam.
  useEffect(() => {
    const unlockAt = getUnlockAtMs(ANNIVERSARY_DATE);
    const tick = () => {
      const now = Date.now();
      const next = getUnlockCountdown(now);
      setCountdown(next);
      if (next.isUnlocked || now >= unlockAt) finish("time");
    };
    tick();
    const interval = window.setInterval(tick, 500);
    const remaining = unlockAt - Date.now();
    let timeout: number | null = null;
    if (remaining > 0 && remaining < 2_147_000_000) {
      timeout = window.setTimeout(tick, remaining + 20);
    }
    return () => {
      window.clearInterval(interval);
      if (timeout !== null) window.clearTimeout(timeout);
    };
  }, [finish]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCode(normalizeUnlockInput(event.target.value));
    if (error) setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (leaving) return;
    if (isUnlockCode(code)) {
      setError("");
      finish("code");
      return;
    }
    if (code.length === 0) {
      setError("Type the four digits first.");
      return;
    }
    setError("Not quite. Try again.");
    setShaking(true);
  };

  return (
    <div
      className={`unlock-gate ${leaving ? "is-leaving" : ""}`.trim()}
      data-testid="unlock-gate"
      data-leaving={leaving ? "true" : undefined}
    >
      <div className="unlock-gate-bg" aria-hidden="true">
        <span className="unlock-gate-glow unlock-gate-glow--one" />
        <span className="unlock-gate-glow unlock-gate-glow--two" />
        {Array.from({ length: 10 }).map((_, index) => (
          <span key={index} className={`unlock-gate-petal unlock-gate-petal--${index + 1}`} />
        ))}
      </div>

      <img
        className="unlock-gate-bouquet"
        src={assetPath("/images/bouquet.webp")}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <div className="unlock-gate-sealion" aria-hidden="true">
        <SeaLion variant="letter" />
      </div>

      <main className="unlock-gate-card" aria-labelledby="unlock-title">
        <span className="unlock-gate-tape" aria-hidden="true" />
        <span className="unlock-gate-seal" aria-hidden="true">
          <HeartIcon />
        </span>

        <p className="unlock-gate-kicker">
          <HeartIcon />
          <span>For Joy, from Tyson</span>
          <HeartIcon />
        </p>

        <h1 id="unlock-title" className="unlock-gate-title">
          I made you something
        </h1>
        <p className="unlock-gate-sub">
          It's an anniversary gift I made for you. It opens by itself at midnight on our first
          anniversary, or you can use our little code now.
        </p>

        <div
          className="unlock-gate-countdown"
          role="timer"
          aria-label="Countdown until the gift opens"
          data-testid="unlock-countdown"
        >
          {UNITS.map((unit) => (
            <div className="unlock-gate-unit" key={unit.key}>
              <span className="unlock-gate-value" data-testid={`gate-${unit.key}`} suppressHydrationWarning>
                {countdown ? pad2(countdown[unit.key]) : "--"}
              </span>
              <span className="unlock-gate-label">{unit.label}</span>
            </div>
          ))}
        </div>
        <p className="unlock-gate-date">
          <LockIcon />
          <span>Unlocks on its own at 00:00 · 18 December 2026 · Vietnam time</span>
        </p>

        <div className="unlock-gate-divider" aria-hidden="true">
          <span />
        </div>

        <form
          className={`unlock-gate-form ${shaking ? "is-shaking" : ""}`.trim()}
          onSubmit={handleSubmit}
          onAnimationEnd={() => setShaking(false)}
          noValidate
        >
          <label className="unlock-gate-form-label" htmlFor="unlock-code">
            Don’t want to wait? Type our little code
          </label>
          <div className="unlock-gate-row">
            <input
              id="unlock-code"
              name="unlock-code"
              className="unlock-gate-input"
              data-testid="unlock-input"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={8}
              placeholder="••••"
              value={code}
              onChange={handleChange}
              aria-invalid={error ? true : undefined}
              aria-describedby="unlock-hint unlock-error"
              disabled={leaving}
            />
            <button type="submit" className="unlock-gate-submit" data-testid="unlock-submit" disabled={leaving}>
              Unlock
              <HeartIcon />
            </button>
          </div>
          <p
            id="unlock-error"
            className={`unlock-gate-error ${error ? "is-visible" : ""}`.trim()}
            role="alert"
            aria-live="assertive"
          >
            {error || "\u00A0"}
          </p>
        </form>

        <div className="unlock-gate-hint-box" data-testid="unlock-hint" id="unlock-hint">
          <SparkleIcon />
          <p>
            <strong>Hint:</strong> {UNLOCK_HINT}
          </p>
        </div>

        <p className="unlock-gate-foot">
          From Tyson
          <HeartIcon />
          18 December 2026
        </p>
      </main>
    </div>
  );
}
