"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { StoryPhoto, StorybookRuntime } from "@/lib/storybook";
import { useScrapbookMusic } from "../ScrapbookMusicProvider";
import { CloseIcon } from "../icons";
import { BookCover, BookStage, type StoryTurn } from "./BookStage";
import VideoCollection from "./VideoCollection";

type Phase = "closed" | "opening" | "reading" | "videos";

interface StorybookExperienceProps {
  storybook: StorybookRuntime;
  onExplore: () => void;
}

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 899px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isMobile;
}

export default function StorybookExperience({ storybook, onExplore }: StorybookExperienceProps) {
  const reduce = useReducedMotion() ?? false;
  const isMobile = useIsMobile();
  const { beginStorybook, pauseForCover, toggleMute, playerReady, unavailable, labels } =
    useScrapbookMusic();

  const [phase, setPhase] = useState<Phase>("closed");
  const [pageIndex, setPageIndex] = useState(0);
  const [turn, setTurnState] = useState<StoryTurn | null>(null);
  const [paused, setPaused] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [zoomPhoto, setZoomPhoto] = useState<StoryPhoto | null>(null);

  const turnRef = useRef<StoryTurn | null>(null);
  const turnIdRef = useRef(0);
  const turnTimeoutRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const pages = storybook.pages;
  const total = pages.length;
  // Safari only starts sound when the player is already loaded at tap time.
  const musicLoading = !playerReady && !unavailable;

  const clearTurnTimeout = useCallback(() => {
    if (turnTimeoutRef.current !== null) {
      window.clearTimeout(turnTimeoutRef.current);
      turnTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      if (turnTimeoutRef.current !== null) window.clearTimeout(turnTimeoutRef.current);
    };
  }, []);

  // A fresh storybook rests on its cover with the song waiting, so replaying
  // from the scrapbook also starts the music again when Joy opens the book.
  useEffect(() => {
    pauseForCover();
  }, [pauseForCover]);

  const finishTurn = useCallback(
    (id?: number) => {
      const current = turnRef.current;
      if (!current) return;
      if (id !== undefined && current.id !== id) return;
      turnRef.current = null;
      clearTurnTimeout();
      setTurnState(null);
      setPageIndex(current.target);
      setTimerKey((key) => key + 1);
    },
    [clearTurnTimeout],
  );

  const beginTurn = useCallback(
    (next: StoryTurn) => {
      turnRef.current = next;
      setTurnState(next);
      clearTurnTimeout();
      // Safety net in case animationend is missed (background tab, old browser).
      turnTimeoutRef.current = window.setTimeout(() => finishTurn(next.id), 1400);
    },
    [clearTurnTimeout, finishTurn],
  );

  const goVideos = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    clearTurnTimeout();
    turnRef.current = null;
    setTurnState(null);
    setZoomPhoto(null);
    setPhase("videos");
  }, [clearTurnTimeout]);

  const handleOpen = useCallback(() => {
    if (phase !== "closed" || musicLoading) return;
    // The shared romantic playlist starts with this gesture on a ready player.
    beginStorybook();
    setPhase("opening");
    if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(
      () => {
        openTimerRef.current = null;
        setPageIndex(0);
        setPaused(false);
        turnRef.current = null;
        setTurnState(null);
        setZoomPhoto(null);
        setTimerKey((key) => key + 1);
        setPhase("reading");
      },
      reduce ? 260 : 1500,
    );
  }, [beginStorybook, musicLoading, phase, reduce]);

  const goNext = useCallback(() => {
    if (phase !== "reading" || turnRef.current) return;
    if (isMobile) {
      const target = pageIndex + 1;
      if (target >= total) {
        goVideos();
        return;
      }
      if (reduce) {
        setPageIndex(target);
        setTimerKey((key) => key + 1);
        return;
      }
      turnIdRef.current += 1;
      beginTurn({
        id: turnIdRef.current,
        dir: 1,
        mode: "single",
        front: pageIndex,
        back: null,
        underLeft: null,
        underRight: null,
        underPage: target,
        target,
      });
      return;
    }
    const target = pageIndex + 2;
    if (target >= total) {
      goVideos();
      return;
    }
    if (reduce) {
      setPageIndex(target);
      setTimerKey((key) => key + 1);
      return;
    }
    turnIdRef.current += 1;
    beginTurn({
      id: turnIdRef.current,
      dir: 1,
      mode: "spread",
      front: pageIndex + 1,
      back: pageIndex + 2,
      underLeft: pageIndex,
      underRight: pageIndex + 3 < total ? pageIndex + 3 : null,
      underPage: null,
      target,
    });
  }, [beginTurn, goVideos, isMobile, pageIndex, phase, reduce, total]);

  const goPrev = useCallback(() => {
    if (phase !== "reading" || turnRef.current) return;
    if (isMobile) {
      const target = pageIndex - 1;
      if (target < 0) return;
      if (reduce) {
        setPageIndex(target);
        setTimerKey((key) => key + 1);
        return;
      }
      turnIdRef.current += 1;
      beginTurn({
        id: turnIdRef.current,
        dir: -1,
        mode: "single",
        front: target,
        back: null,
        underLeft: null,
        underRight: null,
        underPage: pageIndex,
        target,
      });
      return;
    }
    const target = pageIndex - 2;
    if (target < 0) return;
    if (reduce) {
      setPageIndex(target);
      setTimerKey((key) => key + 1);
      return;
    }
    turnIdRef.current += 1;
    beginTurn({
      id: turnIdRef.current,
      dir: -1,
      mode: "spread",
      front: pageIndex - 1,
      back: pageIndex,
      underLeft: target,
      underRight: pageIndex + 1 < total ? pageIndex + 1 : null,
      underPage: null,
      target,
    });
  }, [beginTurn, isMobile, pageIndex, phase, reduce, total]);

  const togglePause = useCallback(() => {
    if (paused) {
      setPaused(false);
      setTimerKey((key) => key + 1);
    } else {
      setPaused(true);
    }
  }, [paused]);

  const handleSkip = useCallback(() => {
    if (phase === "reading" || phase === "opening") {
      goVideos();
    }
  }, [goVideos, phase]);

  const handleReplay = useCallback(() => {
    // Rest on the cover until Joy opens the book again; the song keeps its
    // place and resumes from the same moment.
    pauseForCover();
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    clearTurnTimeout();
    turnRef.current = null;
    setTurnState(null);
    setZoomPhoto(null);
    setPhase("closed");
    setPageIndex(0);
    setPaused(false);
    setTimerKey((key) => key + 1);
  }, [clearTurnTimeout, pauseForCover]);

  // Automatic page turns with a comfortable reading time. The finale is
  // never taken away automatically: Joy turns to the films when she is ready.
  const isFinaleNow = isMobile
    ? Boolean(pages[pageIndex]?.isFinale)
    : pages.slice(pageIndex, pageIndex + 2).some((item) => item.isFinale);
  const unitDuration = isMobile
    ? (pages[pageIndex]?.durationMs ?? 11000)
    : Math.max(
        pages[pageIndex]?.durationMs ?? 0,
        pages[pageIndex + 1]?.durationMs ?? 0,
        11000,
      );

  useEffect(() => {
    if (phase !== "reading" || paused || zoomPhoto || turn || isFinaleNow) return;
    const timer = window.setTimeout(() => goNext(), unitDuration);
    return () => window.clearTimeout(timer);
  }, [phase, paused, zoomPhoto, turn, isFinaleNow, unitDuration, pageIndex, timerKey, goNext]);

  // Warm up the coming pages' photos so page turns feel instant.
  useEffect(() => {
    if (phase !== "reading") return;
    const ahead = isMobile ? [pageIndex + 1] : [pageIndex + 2, pageIndex + 3];
    ahead.forEach((index) => {
      const next = pages[index];
      if (!next) return;
      next.photos.forEach((photo) => {
        const image = new Image();
        image.src = photo.src;
      });
    });
  }, [phase, pageIndex, pages, isMobile]);

  // Keyboard shortcuts while reading; M mutes the shared soundtrack in videos too.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (zoomPhoto) {
        if (event.key === "Escape") {
          event.preventDefault();
          setZoomPhoto(null);
        }
        return;
      }
      if (phase !== "reading" && phase !== "videos") return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key.toLowerCase() === "m") {
        toggleMute();
        return;
      }
      if (phase !== "reading") return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === " " && tag !== "BUTTON" && tag !== "A") {
        event.preventDefault();
        togglePause();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, zoomPhoto, goNext, goPrev, togglePause, toggleMute]);

  return (
    <motion.div
      className={`storybook-stage storybook-stage--${phase}`}
      data-testid="storybook"
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Our Little Story, a storybook for Joy"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: reduce ? 1 : 1.03,
        transition: { duration: reduce ? 0.05 : 0.5, ease: "easeInOut" },
      }}
      transition={{ duration: reduce ? 0.05 : 0.45 }}
    >
      <div className="storybook-ambient" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, index) => (
          <span key={index} className={`story-petal story-petal--${(index % 7) + 1}`} />
        ))}
        <span className="story-glow story-glow--one" />
        <span className="story-glow story-glow--two" />
      </div>

      {phase === "closed" || phase === "opening" ? (
        <BookCover
          cover={storybook.cover}
          opening={phase === "opening"}
          musicLoading={musicLoading}
          loadingLabel={labels.loading}
          reduce={reduce}
          onOpen={handleOpen}
        />
      ) : null}

      {phase === "reading" ? (
        <BookStage
          storybook={storybook}
          pageIndex={pageIndex}
          turn={turn}
          isMobile={isMobile}
          paused={paused}
          timerKey={timerKey}
          reduce={reduce}
          onPrev={goPrev}
          onNext={goNext}
          onTogglePause={togglePause}
          onSkip={handleSkip}
          onFinishStory={goVideos}
          onOpenZoom={setZoomPhoto}
          onTurnEnd={finishTurn}
        />
      ) : null}

      {phase === "videos" ? (
        <VideoCollection
          videos={storybook.videos}
          ending={storybook.ending}
          onExplore={onExplore}
          onReplay={handleReplay}
        />
      ) : null}

      {zoomPhoto
        ? createPortal(
            <div
              className="story-zoom"
              role="dialog"
              aria-modal="true"
              aria-label="Our chat screenshot, enlarged"
              onClick={() => setZoomPhoto(null)}
            >
              <img src={zoomPhoto.src} alt={zoomPhoto.alt} draggable={false} />
              <button
                type="button"
                className="story-zoom-close"
                onClick={(event) => {
                  event.stopPropagation();
                  setZoomPhoto(null);
                }}
                aria-label="Close enlarged screenshot"
                autoFocus
              >
                <CloseIcon />
              </button>
            </div>,
            document.body,
          )
        : null}
    </motion.div>
  );
}
