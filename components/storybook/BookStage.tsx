"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, type TouchEvent as ReactTouchEvent } from "react";
import { assetPath } from "@/lib/asset-path";
import type { StoryCover, StoryPhoto, StorybookRuntime } from "@/lib/storybook";
import SeaLion from "../SeaLion";
import { HeartIcon } from "../icons";
import StoryPage from "./StoryPage";
import StorybookControls from "./StorybookControls";
import StorybookMusic from "./StorybookMusic";

interface BookCoverProps {
  cover: StoryCover;
  opening: boolean;
  musicLoading: boolean;
  loadingLabel: string;
  reduce: boolean;
  onOpen: () => void;
}

export function BookCover({
  cover,
  opening,
  musicLoading,
  loadingLabel,
  reduce,
  onOpen,
}: BookCoverProps) {
  const openRef = useRef<HTMLButtonElement>(null);
  const openDisabled = opening || musicLoading;

  useEffect(() => {
    if (!opening) openRef.current?.focus({ preventScroll: true });
  }, [opening]);

  return (
    <div
      className={`story-cover-scene ${opening ? "is-opening" : ""} ${reduce ? "is-reduced" : ""}`}
      data-testid="storybook-cover"
      aria-busy={musicLoading || undefined}
    >
      <div className="story-cover-glow" aria-hidden="true" />

      <div className="story-cover-petals" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, index) => (
          <span key={index} className={`story-cover-petal story-cover-petal--${index + 1}`} />
        ))}
      </div>

      <div className="story-book-stage">
        <button
          type="button"
          ref={openRef}
          className="story-book-closed"
          onClick={onOpen}
          disabled={openDisabled}
          aria-label={`${cover.title} — ${musicLoading ? loadingLabel : cover.openLabel}`}
        >
          <span className="story-book-shadow" aria-hidden="true" />
          <span className="story-book-pages-edge story-book-pages-edge--right" aria-hidden="true" />
          <span className="story-book-pages-edge story-book-pages-edge--bottom" aria-hidden="true" />

          <span className="story-book-peek" aria-hidden="true">
            <span className="story-book-peek-rule" />
            <span className="story-book-peek-date">{cover.date}</span>
            <span className="story-book-peek-heart">
              <HeartIcon />
            </span>
          </span>

          <span className="story-book-cover" aria-hidden="true">
            <span className="story-cover-front">
              <span className="story-cover-spine" />
              <span className="story-cover-frame">
                <span className="story-cover-kicker">{cover.kicker}</span>
                <img
                  className="story-cover-bouquet"
                  src={assetPath("/images/bouquet.webp")}
                  alt=""
                  draggable={false}
                />
                <span className="story-cover-title">{cover.title}</span>
                <span className="story-cover-rule" />
                <span className="story-cover-subtitle">{cover.subtitle}</span>
                <span className="story-cover-dedication">{cover.dedication}</span>
                <span className="story-cover-sealion">
                  <SeaLion variant="letter" />
                </span>
                <span className="story-cover-date">{cover.date}</span>
                <span className="story-cover-seal">
                  <HeartIcon />
                </span>
              </span>
              <span className="story-cover-corner story-cover-corner--tl" />
              <span className="story-cover-corner story-cover-corner--tr" />
              <span className="story-cover-corner story-cover-corner--bl" />
              <span className="story-cover-corner story-cover-corner--br" />
            </span>

            <span className="story-cover-inside">
              <span className="story-inside-sealion">
                <SeaLion variant="album" />
              </span>
              <span className="story-inside-script">For Joy</span>
              <span className="story-inside-line">from Tyson</span>
              <span className="story-inside-rule" />
              <span className="story-inside-date">{cover.date}</span>
              <span className="story-inside-heart">
                <HeartIcon />
              </span>
            </span>
          </span>

          <span className="story-book-ribbon" aria-hidden="true" />
        </button>
      </div>

      <div className="story-cover-actions">
        <button
          type="button"
          className="story-btn story-btn--primary story-open-btn"
          onClick={onOpen}
          disabled={openDisabled}
        >
          {musicLoading ? loadingLabel : opening ? "Opening..." : cover.openLabel}
          <HeartIcon />
        </button>
        <p className="story-cover-hint" aria-live="polite">
          {musicLoading ? "One moment..." : opening ? "Here we go..." : cover.hint}
        </p>
      </div>
    </div>
  );
}

/** One leaf turning between spreads (desktop) or single pages (mobile). */
export interface StoryTurn {
  id: number;
  dir: 1 | -1;
  mode: "spread" | "single";
  front: number;
  back: number | null;
  underLeft: number | null;
  underRight: number | null;
  underPage: number | null;
  target: number;
}

interface BookStageProps {
  storybook: StorybookRuntime;
  pageIndex: number;
  turn: StoryTurn | null;
  isMobile: boolean;
  paused: boolean;
  timerKey: number;
  reduce: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onSkip: () => void;
  onFinishStory: () => void;
  onOpenZoom: (photo: StoryPhoto) => void;
  onTurnEnd: (id: number) => void;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function BookStage({
  storybook,
  pageIndex,
  turn,
  isMobile,
  paused,
  timerKey,
  reduce,
  onPrev,
  onNext,
  onTogglePause,
  onSkip,
  onFinishStory,
  onOpenZoom,
  onTurnEnd,
}: BookStageProps) {
  const readingRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const pages = storybook.pages;
  const total = pages.length;
  const page = pages[pageIndex];

  useEffect(() => {
    readingRef.current?.focus({ preventScroll: true });
  }, []);

  if (!page) return null;

  const visiblePages = isMobile
    ? [page]
    : [pages[pageIndex], pages[pageIndex + 1]].filter(Boolean);
  const isFinaleVisible = visiblePages.some((item) => item.isFinale);
  const durationMs = isMobile
    ? page.durationMs
    : Math.max(...visiblePages.map((item) => item.durationMs), 11000);

  const spreadLeft = turn ? turn.underLeft : pageIndex;
  const spreadRight = turn ? turn.underRight : pageIndex + 1;
  const singlePage = turn ? turn.underPage : pageIndex;

  const firstShown = pageIndex + 1;
  const lastShown = isMobile ? pageIndex + 1 : Math.min(pageIndex + 2, total);
  const counterCurrent =
    firstShown === lastShown ? pad(firstShown) : `${pad(firstShown)}–${pad(lastShown)}`;
  const counterTotal = pad(total);
  const counterLabel =
    firstShown === lastShown
      ? `Page ${firstShown} of ${total}`
      : `Pages ${firstShown} and ${lastShown} of ${total}`;

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      touchRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;
    if (elapsed > 900) return;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    if (dx < 0) onNext();
    else onPrev();
  };

  return (
    <div
      className={`storybook-reading ${reduce ? "is-reduced" : ""}`}
      ref={readingRef}
      tabIndex={-1}
      data-testid="storybook-reading"
    >
      <header className="storybook-topbar">
        <p className="storybook-brand">
          <span className="storybook-brand-mark" aria-hidden="true">
            ✦
          </span>
          {storybook.cover.title}
          <span className="storybook-brand-sub">For Joy</span>
        </p>
        <StorybookMusic />
      </header>

      {isFinaleVisible ? (
        <div className="storybook-progress storybook-progress--quiet" aria-hidden="true" />
      ) : (
        <div className="storybook-progress" aria-hidden="true">
          <span
            key={`${isMobile ? pageIndex : `${pageIndex}-${pageIndex + 1}`}-${timerKey}`}
            className="storybook-progress-fill"
            style={
              {
                "--story-duration": `${durationMs}ms`,
                animationPlayState: paused || turn ? "paused" : "running",
              } as CSSProperties
            }
          />
        </div>
      )}

      <div
        className="storybook-book-wrap"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchRef.current = null;
        }}
      >
        <div className="storybook-book" data-mode={isMobile ? "single" : "spread"}>
          <span className="storybook-book-edge storybook-book-edge--left" aria-hidden="true" />
          <span className="storybook-book-edge storybook-book-edge--right" aria-hidden="true" />
          <span className="storybook-book-edge storybook-book-edge--bottom" aria-hidden="true" />
          <span className="storybook-ribbon" aria-hidden="true" />

          <div
            className="storybook-spread"
            data-mode={isMobile ? "single" : "spread"}
            data-turning={turn ? "true" : undefined}
          >
            {isMobile ? (
              <div className="storybook-page-slot storybook-page-slot--single">
                {singlePage != null && pages[singlePage] ? (
                  <StoryPage
                    page={pages[singlePage]}
                    finale={storybook.finale}
                    onFinishStory={onFinishStory}
                    onOpenZoom={onOpenZoom}
                  />
                ) : (
                  <div className="storybook-blank-page" />
                )}
              </div>
            ) : (
              <>
                <div className="storybook-page-slot storybook-page-slot--left">
                  {spreadLeft != null && pages[spreadLeft] ? (
                    <StoryPage
                      page={pages[spreadLeft]}
                      finale={storybook.finale}
                      onFinishStory={onFinishStory}
                      onOpenZoom={onOpenZoom}
                    />
                  ) : (
                    <div className="storybook-blank-page" />
                  )}
                </div>
                <div className="storybook-page-slot storybook-page-slot--right">
                  {spreadRight != null && pages[spreadRight] ? (
                    <StoryPage
                      page={pages[spreadRight]}
                      finale={storybook.finale}
                      onFinishStory={onFinishStory}
                      onOpenZoom={onOpenZoom}
                    />
                  ) : (
                    <div className="storybook-blank-page" />
                  )}
                </div>
              </>
            )}

            {turn ? (
              <>
                <span
                  key={`shade-${turn.id}`}
                  className={`storybook-turn-shade storybook-turn-shade--${turn.mode} storybook-turn-shade--${turn.dir > 0 ? "next" : "prev"}`}
                  aria-hidden="true"
                />
                <div
                  key={`leaf-${turn.id}`}
                  className={`storybook-leaf storybook-leaf--${turn.mode} storybook-leaf--${turn.dir > 0 ? "next" : "prev"}`}
                  aria-hidden="true"
                  inert={true}
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) onTurnEnd(turn.id);
                  }}
                >
                  <div className="storybook-leaf-face storybook-leaf-face--front">
                    {pages[turn.front] ? (
                      <StoryPage page={pages[turn.front]} finale={storybook.finale} onFinishStory={onFinishStory} />
                    ) : (
                      <div className="storybook-blank-page" />
                    )}
                  </div>
                  <div className="storybook-leaf-face storybook-leaf-face--back">
                    {turn.back != null && pages[turn.back] ? (
                      <StoryPage page={pages[turn.back]} finale={storybook.finale} onFinishStory={onFinishStory} />
                    ) : (
                      <div className="storybook-blank-page storybook-blank-page--back" />
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <StorybookControls
        controls={storybook.controls}
        counterCurrent={counterCurrent}
        counterTotal={counterTotal}
        counterLabel={counterLabel}
        paused={paused}
        isFinale={isFinaleVisible}
        busy={Boolean(turn)}
        canPrev={pageIndex > 0}
        onPrev={onPrev}
        onNext={onNext}
        onTogglePause={onTogglePause}
        onSkip={onSkip}
      />
    </div>
  );
}
