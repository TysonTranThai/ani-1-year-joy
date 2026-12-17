"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { assetPath } from "@/lib/asset-path";
import type { SiteContent } from "@/lib/types";
import SeaLion from "./SeaLion";
import { HeartIcon, SparkleIcon } from "./icons";

interface OpeningCoverProps {
  site: SiteContent;
  onFinish: () => void;
}

export default function OpeningCover({ site, onFinish }: OpeningCoverProps) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<"closed" | "opening">("closed");
  const [noCount, setNoCount] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);
  const { cover } = site;

  useEffect(() => {
    // Move focus into the dialog and keep Tab inside it.
    const node = dialogRef.current;
    yesRef.current?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !node) return;
      const items = Array.from(
        node.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"),
      ).filter((element) => element.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || !node.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || !node.contains(current))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleOpen = useCallback(() => {
    if (stage === "opening") return;
    setStage("opening");
    timerRef.current = window.setTimeout(
      () => {
        onFinish();
      },
      reduce ? 180 : 1550,
    );
  }, [onFinish, reduce, stage]);

  const handleNo = () => {
    if (stage === "opening") return;
    setNoCount((count) => count + 1);
  };

  const reply =
    noCount > 0 ? cover.noReplies[(noCount - 1) % cover.noReplies.length] : null;
  const yesScale = 1 + Math.min(noCount * 0.045, 0.18);

  return (
    <motion.div
      className={`cover-stage ${stage === "opening" ? "is-opening" : ""}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -28, transition: { duration: reduce ? 0.05 : 0.55, ease: "easeInOut" } }}
      transition={{ duration: reduce ? 0.05 : 0.35 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cover-headline"
      aria-describedby="cover-subheading"
      data-testid="opening-cover"
    >
      <div className="cover-gingham cover-gingham--top" aria-hidden="true" />
      <div className="cover-gingham cover-gingham--bottom" aria-hidden="true" />

      <div className="cover-confetti" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, index) => (
          <span key={index} className={`cover-dot cover-dot--${(index % 5) + 1}`} />
        ))}
      </div>

      <img
        className="cover-bouquet"
        src={assetPath("/images/bouquet.webp")}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <SeaLion variant="letter" className="cover-sealion" />

      <div className="cover-inner" ref={dialogRef}>
        <motion.div
          className="cover-card"
          animate={
            stage === "opening" && !reduce
              ? { y: -18, scale: 1.04, opacity: 0, transition: { delay: 0.85, duration: 0.55, ease: "easeIn" } }
              : {}
          }
        >
          <p className="cover-kicker">
            <span aria-hidden="true">✦</span>
            {cover.kicker}
            <span aria-hidden="true">✦</span>
          </p>
          <p className="cover-eyebrow">{cover.eyebrow}</p>
          <h1 id="cover-headline" className="cover-headline">
            {cover.headline}
          </h1>
          <p id="cover-subheading" className="cover-subheading">
            {cover.subheading}
          </p>

          <motion.button
            type="button"
            className="cover-envelope-btn"
            onClick={handleOpen}
            key={noCount}
            animate={
              noCount > 0 && !reduce && stage !== "opening"
                ? { rotate: [0, -2.4, 2.4, -1.4, 0] }
                : {}
            }
            transition={{ duration: 0.45 }}
            aria-label={`${cover.subheading} ${cover.yesLabel}`}
            disabled={stage === "opening"}
          >
            <span className="cover-envelope" aria-hidden="true">
              <span className="cover-envelope-back" />
              <span className="cover-letter">
                <span className="cover-letter-script">For {site.partnerName}</span>
                <span className="cover-letter-rule" />
                <span className="cover-letter-rule cover-letter-rule--short" />
                <span className="cover-letter-heart">
                  <HeartIcon />
                </span>
              </span>
              <span className="cover-envelope-front">
                <span className="cover-envelope-fold cover-envelope-fold--left" />
                <span className="cover-envelope-fold cover-envelope-fold--right" />
                <span className="cover-envelope-fold cover-envelope-fold--bottom" />
              </span>
              <span className="cover-envelope-flap" />
              <span className="cover-seal">
                <span className="cover-seal-inner">
                  <HeartIcon />
                </span>
              </span>
            </span>
          </motion.button>

          <div className="cover-reply-slot" aria-live="polite">
            <AnimatePresence mode="wait">
              {reply ? (
                <motion.p
                  key={reply}
                  className="cover-reply"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  {reply}
                </motion.p>
              ) : (
                <motion.p
                  key="hint"
                  className="cover-reply cover-reply--hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <SparkleIcon /> Go on, open it.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="cover-actions">
            <button
              type="button"
              className="cover-btn cover-btn--no"
              onClick={handleNo}
              disabled={stage === "opening"}
            >
              {cover.noLabel}
            </button>
            <motion.button
              type="button"
              ref={yesRef}
              className="cover-btn cover-btn--yes"
              onClick={handleOpen}
              disabled={stage === "opening"}
              animate={{ scale: yesScale, transition: { type: "spring", stiffness: 260, damping: 18 } }}
            >
              {stage === "opening" ? "Opening..." : cover.yesLabel}
              <HeartIcon />
            </motion.button>
          </div>

          <p className="cover-footnote">{cover.footnote}</p>
        </motion.div>
      </div>
    </motion.div>
  );
}
