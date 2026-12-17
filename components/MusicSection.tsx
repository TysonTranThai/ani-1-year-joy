"use client";

import type { CSSProperties } from "react";
import { formatClock } from "@/lib/countdown";
import type { MusicContent } from "@/lib/types";
import { useScrapbookMusic } from "./ScrapbookMusicProvider";
import { PressedSprig, SectionHeading } from "./Decor";
import {
  CloseIcon,
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  SparkleIcon,
  SpeakerIcon,
} from "./icons";

const MUSIC_STARS: Array<{ left: string; top: string; size: number; delay: number }> = [
  { left: "6%", top: "18%", size: 6, delay: 0 },
  { left: "14%", top: "42%", size: 4, delay: 1.2 },
  { left: "24%", top: "12%", size: 5, delay: 2.1 },
  { left: "38%", top: "8%", size: 4, delay: 0.6 },
  { left: "61%", top: "14%", size: 5, delay: 1.8 },
  { left: "72%", top: "6%", size: 4, delay: 2.8 },
  { left: "86%", top: "22%", size: 6, delay: 0.9 },
  { left: "94%", top: "48%", size: 4, delay: 2.3 },
  { left: "8%", top: "72%", size: 5, delay: 1.5 },
  { left: "90%", top: "80%", size: 5, delay: 0.3 },
  { left: "48%", top: "92%", size: 4, delay: 2.6 },
  { left: "33%", top: "76%", size: 4, delay: 1.1 },
];

export default function MusicSection({
  music,
  partnerName,
  storybookOpen = false,
}: {
  music: MusicContent;
  partnerName: string;
  storybookOpen?: boolean;
}) {
  const {
    config,
    labels,
    tracks: configTracks,
    trackIndex,
    activeTrack,
    setHost,
    playerReady,
    sourceState,
    playbackState,
    playing,
    unavailable,
    blocked,
    wantsPlay,
    volume,
    isMuted,
    videoOpen,
    setVideoOpen,
    timing,
    togglePlay,
    toggleMute,
    handleVolume,
    seekTo,
    selectTrack,
    nextTrack,
  } = useScrapbookMusic();

  // The playable playlist comes from the soundtrack config. Notes and artwork
  // still come from the editable music section when a song matches.
  const playlist = configTracks.map((track) => {
    const titleKey = track.title.trim().toLowerCase();
    const fullKey = `${track.title} ${track.artist}`.trim().toLowerCase();
    const contentSong =
      music.songs.find(
        (song) => `${song.title} ${song.artist}`.trim().toLowerCase() === fullKey,
      ) ?? music.songs.find((song) => song.title.trim().toLowerCase() === titleKey);
    return {
      ...track,
      note: contentSong?.note?.trim() || track.note,
      artwork: contentSong?.artwork || "",
    };
  });
  const active = playlist[trackIndex] ?? playlist[0] ?? {
    ...activeTrack,
    artwork: "",
  };
  const isCurrentTrack = (index: number) => index === trackIndex;

  const safeDuration = timing.duration > 0 ? timing.duration : active.durationSeconds;
  const clampedTime = Math.min(Math.max(0, timing.current), safeDuration);
  const progressPercent =
    safeDuration > 0 ? Math.min(100, (clampedTime / safeDuration) * 100) : 0;

  let statusLabel = labels.eyebrow;
  if (sourceState === "loading") statusLabel = labels.loading;
  else if (unavailable) statusLabel = labels.unavailable;
  else if (playing) statusLabel = music.nowPlayingLabel;
  else if (blocked) statusLabel = labels.blocked;
  else if (playbackState === 2) statusLabel = music.pausedLabel;
  else if (wantsPlay) statusLabel = labels.loading;

  const playLabel = playing ? labels.pause : labels.play;
  const muteLabel = isMuted ? labels.unmute : labels.mute;
  const dockClassName = [
    "music-dock",
    playing ? "is-playing" : "",
    storybookOpen ? "is-dormant" : "",
    videoOpen ? "is-video-open" : "",
    blocked ? "is-blocked" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <section id="songs" className="music-section" aria-labelledby="songs-title">
        <div className="gingham-band gingham-band--wine music-band-top" aria-hidden="true" />
        <div className="music-glow" aria-hidden="true" />
        <div className="music-stars" aria-hidden="true">
          {MUSIC_STARS.map((star, index) => (
            <span
              key={index}
              className="music-star"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
        </div>
        <PressedSprig className="music-sprig music-sprig--left" />
        <PressedSprig className="music-sprig music-sprig--right" />

        <div className="container music-container">
          <SectionHeading
            id="songs-title"
            eyebrow={music.eyebrow}
            title={music.title}
            subtitle={music.subtitle}
            light
          />

          {music.listenNote ? (
            <p className="music-listen-note">
              <SparkleIcon />
              <span>{music.listenNote}</span>
            </p>
          ) : null}

          {music.placeholder ? (
            <p className="music-sample-note">
              <span className="music-sample-dot" aria-hidden="true" />
              {music.placeholderNotice}
            </p>
          ) : null}

          <div className="music-layout">
            <div className="tracklist-panel">
              <div className="tracklist-head">
                <span>The playlist</span>
                <span>{String(playlist.length).padStart(2, "0")} tracks</span>
              </div>

              <ol className="tracklist">
                {playlist.map((track, index) => {
                  const isCurrent = isCurrentTrack(index);
                  const rowLabel = isCurrent
                    ? `${playLabel}: ${track.title} by ${track.artist}`
                    : `${labels.play} from ${formatClock(track.startSeconds)}: ${track.title} by ${track.artist}`;
                  return (
                    <li key={track.id}>
                      <button
                        type="button"
                        className={`track-row ${isCurrent ? "is-active" : ""}`}
                        onClick={() => {
                          if (isCurrent) togglePlay();
                          else selectTrack(index);
                        }}
                        disabled={unavailable}
                        aria-label={rowLabel}
                        aria-pressed={isCurrent ? playing : undefined}
                        data-testid={isCurrent ? "music-featured-row" : "music-track-row"}
                        data-track-id={track.id}
                      >
                        <span className="track-number" aria-hidden="true">
                          {isCurrent && playing ? (
                            <span className="track-eq">
                              <span />
                              <span />
                              <span />
                            </span>
                          ) : (
                            String(index + 1).padStart(2, "0")
                          )}
                        </span>
                        <span className="track-main">
                          <span className="track-title-row">
                            <span className="track-title">{track.title}</span>
                            {isCurrent ? (
                              <span className="track-badge">{labels.featuredBadge}</span>
                            ) : null}
                          </span>
                          <span className="track-artist">{track.artist}</span>
                          <span className="track-note">{track.note}</span>
                        </span>
                        <span
                          className={`track-play ${isCurrent ? "is-active" : ""}`}
                          aria-hidden="true"
                        >
                          {isCurrent && playing ? <PauseIcon /> : <PlayIcon />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="tracklist-foot">
                <HeartIcon />
                <span>Pick a song. Each one starts at the best part.</span>
                <HeartIcon />
              </div>
            </div>

            <div className="turntable-side">
              <div className={`turntable ${playing ? "is-playing" : ""}`}>
                <div className="turntable-plinth">
                  <span className="turntable-ring" aria-hidden="true" />
                  <div className="vinyl" aria-hidden="true">
                    <span className="vinyl-grooves" />
                    {active.artwork ? (
                      <img className="vinyl-art" src={active.artwork} alt="" draggable={false} />
                    ) : (
                      <span className="vinyl-label">
                        <span className="vinyl-label-top">{active.title}</span>
                        <HeartIcon />
                        <span className="vinyl-label-bottom">for {partnerName}</span>
                      </span>
                    )}
                    <span className="vinyl-shine" />
                    <span className="vinyl-hole" />
                  </div>

                  <div className="tonearm" aria-hidden="true">
                    <span className="tonearm-pivot" />
                    <span className="tonearm-arm" />
                    <span className="tonearm-head" />
                  </div>

                  <span className="turntable-knob" aria-hidden="true" />
                  <span className="turntable-label" aria-hidden="true">
                    33⅓ rpm · stereo
                  </span>
                </div>
                <span className="turntable-shadow" aria-hidden="true" />
              </div>

              <div className="player-card" data-testid="music-card">
                <div className="player-topline">
                  <p className="player-status" aria-live="polite">
                    <span className={`player-dot ${playing ? "is-playing" : ""}`} aria-hidden="true" />
                    {statusLabel}
                  </p>
                  {isMuted ? (
                    <span className="sample-chip sample-chip--small">{labels.mutedLabel}</span>
                  ) : null}
                </div>

                <h3 className="player-title">{active.title}</h3>
                <p className="player-artist">{active.artist}</p>
                <p className="player-note">{active.note}</p>

                <p className="player-start-note">
                  <SparkleIcon />
                  <span>{active.startHint}</span>
                </p>

                <div className="player-progress">
                  <span className="player-time">{formatClock(clampedTime)}</span>
                  <input
                    type="range"
                    className="player-range"
                    min={0}
                    max={Math.max(1, Math.round(safeDuration))}
                    step={1}
                    value={Math.round(clampedTime)}
                    disabled={!playerReady || unavailable}
                    aria-label={labels.seek}
                    onChange={(event) => seekTo(Number(event.target.value))}
                    style={{ "--progress": `${progressPercent}%` } as CSSProperties}
                  />
                  <span className="player-time">{formatClock(safeDuration)}</span>
                </div>

                {sourceState === "unavailable" ? (
                  <p className="player-error" role="alert">
                    {labels.unavailableNote}
                  </p>
                ) : null}

                <div className="player-controls">
                  <button
                    type="button"
                    className="player-skip"
                    onClick={toggleMute}
                    aria-label={muteLabel}
                    aria-pressed={isMuted}
                    data-testid="music-mute"
                  >
                    <SpeakerIcon muted={isMuted} />
                  </button>
                  <button
                    type="button"
                    className="player-play"
                    onClick={togglePlay}
                    disabled={unavailable}
                    aria-label={`${playLabel}: ${active.title}`}
                    aria-pressed={playing}
                    data-testid="music-play"
                  >
                    {playing ? <PauseIcon /> : <PlayIcon />}
                  </button>
                  <button
                    type="button"
                    className="player-skip"
                    onClick={nextTrack}
                    disabled={unavailable}
                    aria-label={labels.next}
                    data-testid="music-next"
                  >
                    <NextIcon />
                  </button>
                  <label className="player-volume">
                    <span className="sr-only">{labels.volume}</span>
                    <SpeakerIcon />
                    <input
                      type="range"
                      className="player-range player-range--volume"
                      min={0}
                      max={100}
                      step={1}
                      value={isMuted ? 0 : volume}
                      onChange={(event) => handleVolume(Number(event.target.value))}
                      aria-label={labels.volume}
                      data-testid="music-volume"
                      style={{ "--progress": `${isMuted ? 0 : volume}%` } as CSSProperties}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <p className="music-source-note">{config.sourceNote}</p>
        </div>

        <div className="gingham-band gingham-band--wine music-band-bottom" aria-hidden="true" />
      </section>

      <div
        className={dockClassName}
        role="region"
        aria-label={`${active.title} by ${active.artist} — background music`}
        aria-hidden={storybookOpen ? true : undefined}
        inert={storybookOpen ? true : undefined}
        data-testid="scrapbook-music-dock"
        data-ready={playerReady ? "true" : "false"}
        data-playing={playing ? "true" : "false"}
        data-blocked={blocked ? "true" : "false"}
        data-video-open={videoOpen ? "true" : "false"}
        data-track-index={trackIndex}
        data-track-title={active.title}
        data-start-seconds={active.startSeconds}
      >
        <div
          className="music-dock-embed"
          data-testid="scrapbook-music-embed"
          aria-hidden={videoOpen ? undefined : true}
          inert={videoOpen ? undefined : true}
        >
          <div className="music-dock-embed-head">
            <span>{active.title} by {active.artist}</span>
            <button
              type="button"
              className="music-dock-embed-close"
              onClick={() => setVideoOpen(false)}
              aria-label={labels.videoClose}
            >
              <CloseIcon />
            </button>
          </div>
          <div className="music-dock-embed-host" ref={setHost} />
        </div>

        <div className="music-dock-card">
          <button
            type="button"
            className="music-dock-disc-btn"
            onClick={() => setVideoOpen((open) => !open)}
            aria-label={videoOpen ? labels.videoClose : labels.videoOpen}
            aria-expanded={videoOpen}
            data-testid="scrapbook-music-video-toggle"
          >
            <span className="music-dock-disc" aria-hidden="true">
              <span className="music-dock-disc-label">
                <HeartIcon />
              </span>
            </span>
          </button>

          <div className="music-dock-meta">
            <p className="music-dock-status" aria-live="polite">
              <span className={`music-dock-dot ${playing ? "is-playing" : ""}`} aria-hidden="true" />
              {statusLabel}
            </p>
            <p className="music-dock-title">{active.title}</p>
            <p className="music-dock-artist">{active.artist}</p>
            <span className="music-dock-progress" aria-hidden="true">
              <span style={{ width: `${progressPercent}%` }} />
            </span>
          </div>

          <div className="music-dock-controls">
            <button
              type="button"
              className="music-dock-btn"
              onClick={toggleMute}
              aria-label={muteLabel}
              aria-pressed={isMuted}
              data-testid="scrapbook-music-mute"
            >
              <SpeakerIcon muted={isMuted} />
            </button>
            <button
              type="button"
              className="music-dock-btn music-dock-btn--play"
              onClick={togglePlay}
              disabled={unavailable}
              aria-label={`${playLabel}: ${active.title}`}
              aria-pressed={playing}
              data-testid="scrapbook-music-play"
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button
              type="button"
              className="music-dock-btn"
              onClick={nextTrack}
              disabled={unavailable}
              aria-label={labels.next}
              data-testid="scrapbook-music-next"
            >
              <NextIcon />
            </button>
          </div>

          <div className="music-dock-volume">
            <label className="music-dock-volume-label">
              <span className="sr-only">{labels.volume}</span>
              <SpeakerIcon />
              <input
                type="range"
                className="music-dock-range"
                min={0}
                max={100}
                step={1}
                value={isMuted ? 0 : volume}
                onChange={(event) => handleVolume(Number(event.target.value))}
                aria-label={labels.volume}
                data-testid="scrapbook-music-volume"
                style={{ "--progress": `${isMuted ? 0 : volume}%` } as CSSProperties}
              />
            </label>
          </div>
        </div>
      </div>
    </>
  );
}
