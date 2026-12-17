"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef } from "react";
import type { StoryEnding, StoryVideos } from "@/lib/storybook";
import { ArrowRightIcon, ReplayIcon, SpeakerIcon } from "../icons";
import StorybookMusic from "./StorybookMusic";

interface VideoCollectionProps {
  videos: StoryVideos;
  ending: StoryEnding;
  onExplore: () => void;
  onReplay: () => void;
}

/** Keep every film silent, even if a native control tries to unmute it. */
function enforceSilent(video: HTMLVideoElement) {
  if (!video.muted) video.muted = true;
  if (video.volume !== 0) video.volume = 0;
}

export default function VideoCollection({
  videos,
  ending,
  onExplore,
  onReplay,
}: VideoCollectionProps) {
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
  }, []);

  // Every film is silent from the first frame and nothing autoplays.
  // This gallery has no connection to the scrapbook music player.
  useEffect(() => {
    Object.values(videoRefs.current).forEach((video) => {
      if (!video) return;
      video.defaultMuted = true;
      video.muted = true;
      video.volume = 0;
      video.pause();
    });
  }, [videos.items]);

  const handlePlay = useCallback((id: string) => {
    // Only one film plays at a time. Starting one never starts another.
    Object.entries(videoRefs.current).forEach(([key, video]) => {
      if (key !== id && video && !video.paused) video.pause();
    });
  }, []);

  return (
    <div
      className="storybook-videos"
      data-testid="storybook-videos"
      ref={rootRef}
      tabIndex={-1}
    >
      <div className="storybook-videos-inner">
        <div className="storybook-videos-top">
          <StorybookMusic />
        </div>
        <header className="storybook-videos-head">
          <p className="story-eyebrow reveal" style={{ "--d": "0.05s" } as CSSProperties}>
            <span>{videos.eyebrow}</span>
          </p>
          <h2 className="storybook-videos-title reveal" style={{ "--d": "0.15s" } as CSSProperties}>
            {videos.title}
          </h2>
          <p className="storybook-videos-sub reveal" style={{ "--d": "0.25s" } as CSSProperties}>
            {videos.subtitle}
          </p>
        </header>

        <div className="video-grid" data-testid="video-grid">
          {videos.items.map((video, index) => (
            <article
              key={video.id}
              className="video-card reveal"
              data-testid={`video-card-${video.id}`}
              style={{ "--d": `${0.15 + index * 0.05}s` } as CSSProperties}
            >
              <div className="video-frame">
                <video
                  ref={(element) => {
                    videoRefs.current[video.id] = element;
                  }}
                  className="video-player"
                  data-testid={`story-video-${video.id}`}
                  src={video.src}
                  poster={video.poster}
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  onPlay={() => handlePlay(video.id)}
                  onLoadedMetadata={(event) => enforceSilent(event.currentTarget)}
                  onVolumeChange={(event) => enforceSilent(event.currentTarget)}
                  aria-label={`${video.title} — ${video.caption} (${videos.silentLabel.toLowerCase()} video)`}
                />
                <span className="video-silent" aria-hidden="true">
                  <SpeakerIcon muted />
                  {videos.silentLabel}
                </span>
                <span className="video-duration" aria-hidden="true">
                  {video.duration}
                </span>
              </div>
              <h3 className="video-title">{video.title}</h3>
              <p className="video-caption">{video.caption}</p>
            </article>
          ))}
        </div>

        <section className="storybook-ending" aria-labelledby="storybook-ending-title">
          <p className="story-eyebrow">
            <span>{ending.eyebrow}</span>
          </p>
          <h2 id="storybook-ending-title" className="storybook-ending-title">
            {ending.title}
          </h2>
          <p className="storybook-ending-text">{ending.text}</p>
          <div className="storybook-ending-actions">
            <button
              type="button"
              className="story-btn story-btn--primary story-explore-btn"
              onClick={onExplore}
            >
              {ending.exploreLabel}
              <ArrowRightIcon />
            </button>
            <button
              type="button"
              className="story-btn story-btn--ghost story-replay-btn"
              onClick={onReplay}
            >
              <ReplayIcon />
              {ending.replayLabel}
            </button>
          </div>
        </section>

        <p className="storybook-videos-foot">From Tyson · 18 December 2026</p>
      </div>
    </div>
  );
}
