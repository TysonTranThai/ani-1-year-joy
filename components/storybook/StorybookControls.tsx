"use client";

import type { StoryControls as StoryControlsCopy } from "@/lib/storybook";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
} from "../icons";

interface StorybookControlsProps {
  controls: StoryControlsCopy;
  counterCurrent: string;
  counterTotal: string;
  counterLabel: string;
  paused: boolean;
  isFinale: boolean;
  busy: boolean;
  canPrev: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onSkip: () => void;
}

export default function StorybookControls({
  controls,
  counterCurrent,
  counterTotal,
  counterLabel,
  paused,
  isFinale,
  busy,
  canPrev,
  onPrev,
  onNext,
  onTogglePause,
  onSkip,
}: StorybookControlsProps) {
  return (
    <nav className="storybook-controls" aria-label="Storybook controls">
      <button
        type="button"
        className="story-ctrl story-ctrl--prev"
        onClick={onPrev}
        disabled={!canPrev || busy}
        aria-label={controls.previous}
        data-testid="storybook-prev"
      >
        <ChevronLeftIcon />
      </button>

      <button
        type="button"
        className="story-ctrl story-ctrl--play"
        onClick={onTogglePause}
        disabled={isFinale}
        aria-label={paused ? controls.resume : controls.pause}
        aria-pressed={paused}
        data-testid="storybook-autoturn"
      >
        {paused ? <PlayIcon /> : <PauseIcon />}
        <span className="story-ctrl-label">{paused ? "Resume" : "Pause"}</span>
      </button>

      <button
        type="button"
        className="story-ctrl story-ctrl--next"
        onClick={onNext}
        disabled={busy}
        aria-label={isFinale ? "Watch our videos" : controls.next}
        data-testid="storybook-next"
      >
        {isFinale ? <ArrowRightIcon /> : <NextIcon />}
      </button>

      <span className="story-ctrl-counter" aria-live="polite" aria-label={counterLabel}>
        {counterCurrent} <span>/ {counterTotal}</span>
      </span>

      <span className="story-ctrl-divider" aria-hidden="true" />

      <button
        type="button"
        className="story-ctrl story-ctrl--skip"
        onClick={onSkip}
        aria-label={controls.skip}
        data-testid="storybook-skip"
      >
        Skip to videos <span aria-hidden="true">»</span>
      </button>
    </nav>
  );
}
