"use client";

import { useEffect, useMemo, useState } from "react";
import { getCountdown, pad2, type CountdownState } from "@/lib/countdown";
import { HeartIcon, SparkleIcon } from "./icons";

interface CountdownProps {
  dateISO: string;
  title: string;
  subtitle: string;
  duringTitle: string;
  duringMessage: string;
  afterTitle: string;
  afterMessage: string;
}

const UNITS = ["Days", "Hours", "Minutes", "Seconds"] as const;

export default function Countdown({
  dateISO,
  title,
  subtitle,
  duringTitle,
  duringMessage,
  afterTitle,
  afterMessage,
}: CountdownProps) {
  const [state, setState] = useState<CountdownState | null>(null);

  useEffect(() => {
    const tick = () => setState(getCountdown(Date.now(), dateISO));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [dateISO]);

  const phase = state?.phase ?? "before";
  const isCelebrating = phase === "during" || phase === "after";
  const digits = useMemo(
    () => [state?.days ?? 0, state?.hours ?? 0, state?.minutes ?? 0, state?.seconds ?? 0].map(pad2),
    [state?.days, state?.hours, state?.minutes, state?.seconds],
  );

  const heading = phase === "during" ? duringTitle : phase === "after" ? afterTitle : title;
  const subheading =
    phase === "before"
      ? subtitle
      : phase === "during"
        ? "18 December 2026 · Vietnam time"
        : `${state?.days ?? 0} ${state?.days === 1 ? "day" : "days"} since our anniversary · Vietnam time`;

  const celebrationMessage = phase === "during" ? duringMessage : afterMessage;

  const screenReaderStatus =
    phase === "during"
      ? `${duringTitle} ${duringMessage}`
      : phase === "after"
        ? `${afterTitle} ${afterMessage}`
        : state
          ? `${state.days} days, ${state.hours} hours, ${state.minutes} minutes until our anniversary.`
          : "Countdown loading.";

  return (
    <div className={`countdown-card countdown-card--${phase}`} data-phase={phase} data-testid="countdown">
      <span className="countdown-pin countdown-pin--left" aria-hidden="true">
        <HeartIcon />
      </span>
      <span className="countdown-pin countdown-pin--right" aria-hidden="true">
        <SparkleIcon />
      </span>

      <div className="countdown-head">
        <p className="countdown-kicker">
          {isCelebrating ? <SparkleIcon /> : <HeartIcon />}
          <span>{heading}</span>
          {isCelebrating ? <SparkleIcon /> : <HeartIcon />}
        </p>
        <p className="countdown-sub">{subheading}</p>
      </div>

      {phase === "before" ? (
        <>
          <div className="countdown-grid" role="group" aria-label="Anniversary countdown">
            {digits.map((value, index) => (
              <div className="countdown-unit" key={UNITS[index]}>
                <span className="countdown-value" suppressHydrationWarning>
                  {state ? value : "--"}
                </span>
                <span className="countdown-label">{UNITS[index]}</span>
              </div>
            ))}
          </div>
          <p className="countdown-foot">Our first anniversary</p>
        </>
      ) : (
        <div className="countdown-celebration">
          <span className="countdown-celebration-mark" aria-hidden="true">
            <HeartIcon />
            <SparkleIcon />
            <HeartIcon />
          </span>
          <p className="countdown-celebration-message">{celebrationMessage}</p>
          <p className="countdown-foot">
            {phase === "during"
              ? "Today is our day."
              : "18 December 2026 · our first anniversary."}
          </p>
        </div>
      )}

      <p className="sr-only" role="status">
        {screenReaderStatus}
      </p>
    </div>
  );
}
