"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { contentHasPlaceholders } from "@/lib/schema";
import { getStorybook } from "@/lib/storybook";
import { loadYouTubeApi } from "@/lib/youtube";
import { isUnlockTime, UNLOCK_COOKIE, UNLOCK_STORAGE_KEY } from "@/lib/unlock";
import type { ContentResponse } from "@/lib/types";
import AlbumSection from "./AlbumSection";
import BeginningSection from "./BeginningSection";
import ChatsSection from "./ChatsSection";
import FinaleSection from "./FinaleSection";
import FirstsSection from "./FirstsSection";
import FiveDaysSection from "./FiveDaysSection";
import HeroSection from "./HeroSection";
import LetterSection from "./LetterSection";
import MusicSection from "./MusicSection";
import ReasonsSection from "./ReasonsSection";
import ScrapbookMusicProvider from "./ScrapbookMusicProvider";
import SiteFooter from "./SiteFooter";
import SiteNav from "./SiteNav";
import TimelineSection from "./TimelineSection";
import StorybookExperience from "./storybook/StorybookExperience";
import UnlockGate from "./UnlockGate";
import { useBodyScrollLock } from "./hooks";
import { ReplayIcon } from "./icons";

export default function JournalShell({
  initialContent,
  initiallyUnlocked = false,
}: {
  initialContent: ContentResponse;
  initiallyUnlocked?: boolean;
}) {
  const content = initialContent.content;
  const storybook = getStorybook();
  const [unlocked, setUnlocked] = useState(initiallyUnlocked);
  const [gateLeaving, setGateLeaving] = useState(false);
  const [gateMounted, setGateMounted] = useState(!initiallyUnlocked);
  const [storybookVisible, setStorybookVisible] = useState(true);
  const [storybookKey, setStorybookKey] = useState(0);
  const shellRef = useRef<HTMLDivElement>(null);
  const gateTimerRef = useRef<number | null>(null);
  useBodyScrollLock(storybookVisible || !unlocked || gateLeaving);

  // Load the music API early so the song is ready as soon as Joy opens the book.
  useEffect(() => {
    loadYouTubeApi().catch(() => {
      // The provider retries and shows the normal error state if this fails.
    });
  }, []);

  useEffect(() => {
    return () => {
      if (gateTimerRef.current !== null) window.clearTimeout(gateTimerRef.current);
    };
  }, []);

  // Remember an earlier unlock on this device, or unlock automatically once the day starts.
  useEffect(() => {
    if (unlocked) return;
    let remembered = false;
    try {
      remembered = window.localStorage.getItem(UNLOCK_STORAGE_KEY) === "1";
    } catch {
      // Private mode can block storage; the cookie and countdown still work.
    }
    if (remembered || isUnlockTime(Date.now())) {
      setUnlocked(true);
      setGateMounted(false);
    }
  }, [unlocked]);

  const unlockExperience = useCallback(() => {
    setUnlocked(true);
    setGateLeaving(true);
    try {
      window.localStorage.setItem(UNLOCK_STORAGE_KEY, "1");
    } catch {
      // Private mode can block storage.
    }
    document.cookie = `${UNLOCK_COOKIE}=1; max-age=31536000; path=/; samesite=lax`;
    if (gateTimerRef.current !== null) window.clearTimeout(gateTimerRef.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gateTimerRef.current = window.setTimeout(() => {
      gateTimerRef.current = null;
      setGateLeaving(false);
      setGateMounted(false);
    }, reduce ? 250 : 900);
  }, []);

  useEffect(() => {
    const node = shellRef.current;
    if (!node) return;
    if (storybookVisible) {
      node.setAttribute("inert", "");
    } else {
      node.removeAttribute("inert");
    }
  }, [storybookVisible, unlocked]);

  const exploreScrapbook = useCallback(() => {
    setStorybookVisible(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const replayStory = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setStorybookKey((key) => key + 1);
    setStorybookVisible(true);
  }, []);

  const hasPlaceholders = contentHasPlaceholders(content);

  return (
    <>
      {unlocked ? (
        <ScrapbookMusicProvider storybookVisible={storybookVisible}>
      <div className="site-shell" ref={shellRef} aria-hidden={storybookVisible ? true : undefined}>
        <SiteNav site={content.site} />
        <main id="main-content">
          <HeroSection content={content} hasPlaceholders={hasPlaceholders} />
          <TimelineSection timeline={content.timeline} />
          <BeginningSection beginning={content.beginning} />
          <FiveDaysSection fiveDays={content.fiveDays} />
          <FirstsSection firsts={content.firsts} />
          <ChatsSection chats={content.chats} />
          <AlbumSection album={content.album} partnerName={content.site.partnerName} />
          <MusicSection
            music={content.music}
            partnerName={content.site.partnerName}
            storybookOpen={storybookVisible}
          />
          <ReasonsSection reasons={content.reasons} />
          <LetterSection letter={content.letter} site={content.site} />
          <FinaleSection
            finale={content.finale}
            partnerName={content.site.partnerName}
            onReplay={replayStory}
          />
        </main>
        <SiteFooter footer={content.footer} site={content.site} />
      </div>

      {!storybookVisible ? (
        <button
          type="button"
          className="replay-story-fab"
          onClick={replayStory}
          aria-label="Replay our story"
        >
          <ReplayIcon />
          <span>Replay our story</span>
        </button>
      ) : null}

      <AnimatePresence>
        {storybookVisible ? (
          <StorybookExperience
            key={`storybook-${storybookKey}`}
            storybook={storybook}
            onExplore={exploreScrapbook}
          />
        ) : null}
      </AnimatePresence>
        </ScrapbookMusicProvider>
      ) : null}
      {gateMounted ? <UnlockGate leaving={gateLeaving} onUnlock={unlockExperience} /> : null}
    </>
  );
}
