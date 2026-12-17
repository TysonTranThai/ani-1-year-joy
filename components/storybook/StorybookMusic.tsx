"use client";

import type { CSSProperties } from "react";
import { useScrapbookMusic } from "../ScrapbookMusicProvider";
import { MusicNoteIcon, PauseIcon, PlayIcon, SpeakerIcon } from "../icons";

/** Compact book-level soundtrack controls: play/pause, mute and volume. */
export default function StorybookMusic({ className = "" }: { className?: string }) {
  const {
    labels,
    activeTrack,
    playing,
    isMuted,
    volume,
    blocked,
    unavailable,
    playerReady,
    togglePlay,
    toggleMute,
    handleVolume,
  } = useScrapbookMusic();

  const isBlocked = blocked && !playing && !unavailable;
  let title = activeTrack.title;
  if (unavailable) title = labels.unavailable;
  else if (isBlocked) title = labels.blocked;
  else if (!playerReady) title = labels.loading;

  return (
    <div
      className={`storybook-music ${isBlocked ? "is-blocked" : ""} ${className}`.trim()}
      role="group"
      aria-label={`${activeTrack.title} by ${activeTrack.artist}, storybook soundtrack`}
      data-testid="storybook-music"
      data-playing={playing ? "true" : "false"}
      data-blocked={isBlocked ? "true" : "false"}
      data-unavailable={unavailable ? "true" : "false"}
    >
      <span className="storybook-music-note" aria-hidden="true">
        <MusicNoteIcon />
      </span>
      <span className="storybook-music-meta">
        <span className="storybook-music-title" aria-live="polite" title={title}>
          {title}
        </span>
        <span className="storybook-music-artist">{activeTrack.artist}</span>
      </span>
      <button
        type="button"
        className="story-music-btn"
        onClick={togglePlay}
        disabled={unavailable}
        aria-label={playing ? labels.pause : labels.play}
        aria-pressed={playing}
        data-testid="storybook-music-play"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <button
        type="button"
        className="story-music-btn"
        onClick={toggleMute}
        disabled={unavailable}
        aria-label={isMuted ? labels.unmute : labels.mute}
        aria-pressed={isMuted}
        data-testid="storybook-music-mute"
      >
        <SpeakerIcon muted={isMuted} />
      </button>
      <label className="storybook-music-volume">
        <span className="sr-only">{labels.volume}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={isMuted ? 0 : volume}
          onChange={(event) => handleVolume(Number(event.target.value))}
          aria-label={labels.volume}
          data-testid="storybook-music-volume"
          style={{ "--progress": `${isMuted ? 0 : volume}%` } as CSSProperties}
        />
      </label>
    </div>
  );
}
