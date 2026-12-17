"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ChatShot, ChatsContent } from "@/lib/types";
import { SectionHeading } from "./Decor";
import SeaLion from "./SeaLion";
import { useBodyScrollLock, useDialogFocus, useHasMounted } from "./hooks";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  HeartIcon,
  ImageIcon,
  SparkleIcon,
} from "./icons";

export default function ChatsSection({ chats }: { chats: ChatsContent }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const mounted = useHasMounted();
  const reduce = useReducedMotion();
  const total = chats.shots.length;

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        return (current + delta + total) % total;
      });
    },
    [total],
  );

  useBodyScrollLock(openIndex !== null);
  const dialogRef = useDialogFocus<HTMLDivElement>(openIndex !== null, close);

  useEffect(() => {
    if (openIndex === null) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openIndex, step]);

  const activeShot: ChatShot | null = openIndex !== null ? chats.shots[openIndex] : null;

  return (
    <section id="chats" className="chats-section" aria-labelledby="chats-title">
      <div className="chats-dots" aria-hidden="true" />
      <div className="gingham-band chats-band" aria-hidden="true" />

      <div className="container chats-container">
        <SectionHeading
          id="chats-title"
          eyebrow={chats.eyebrow}
          title={chats.title}
          subtitle={chats.subtitle}
        />

        <div className="chats-layout">
          <aside className="chats-aside">
            <div className="chats-sealion-stage" aria-hidden="true">
              <span className="chats-sealion-bubble">
                Our first messages. The real ones.
                <HeartIcon />
              </span>
              <SeaLion variant="surprise" className="chats-sealion" />
              <span className="chats-sticker">
                <SparkleIcon />
                Dec 13
              </span>
            </div>

            <div className="chats-note-card">
              <span className="washi-tape washi-tape--rose chats-note-tape" aria-hidden="true" />
              <p>{chats.note}</p>
            </div>

            {chats.placeholder ? (
              <p className="chats-coming-note">
                <ImageIcon />
                <span>{chats.emptyNote}</span>
              </p>
            ) : null}
          </aside>

          <div className="chats-phones" role="list">
            {chats.shots.map((shot, index) => (
              <figure className="chat-card" key={shot.id} role="listitem">
                <button
                  type="button"
                  className="chat-card-btn"
                  onClick={() => setOpenIndex(index)}
                  aria-label={`Open screenshot: ${shot.caption}`}
                >
                  <span className="washi-tape washi-tape--tape chat-tape" aria-hidden="true" />
                  <span className="chat-phone">
                    <span className="chat-phone-top" aria-hidden="true">
                      <span className="chat-phone-speaker" />
                      <span className="chat-phone-camera" />
                    </span>
                    {shot.placeholder ? (
                      <span className="chat-placeholder">
                        <span className="chat-placeholder-badge">Instagram · Dec 13</span>
                        <SeaLion variant="surprise" className="chat-placeholder-sealion" />
                        <span className="chat-placeholder-title">Screenshot goes here</span>
                        <span className="chat-placeholder-sub">The real messages, unchanged.</span>
                      </span>
                    ) : (
                      <img
                        className="chat-shot-img"
                        src={shot.src}
                        alt={shot.alt}
                        loading={index < 2 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                      />
                    )}
                    {shot.placeholder ? (
                      <span className="sample-tag chat-sample-tag">{chats.placeholderTag}</span>
                    ) : null}
                    <span className="chat-zoom" aria-hidden="true">
                      <ImageIcon />
                    </span>
                  </span>
                  <figcaption className="chat-caption">
                    <span className="chat-caption-meta">
                      <span>{shot.date}</span>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </span>
                  </figcaption>
                </button>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {openIndex !== null && activeShot ? (
                <motion.div
                  key="chat-lightbox"
                  className="lightbox chat-lightbox"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0.05 : 0.22 }}
                  onClick={(event) => {
                    if (event.target === event.currentTarget) close();
                  }}
                >
                  <motion.div
                    ref={dialogRef}
                    className="lightbox-card chat-lightbox-card"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Screenshot ${openIndex + 1} of ${total}: ${activeShot.caption}`}
                    tabIndex={-1}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
                    transition={{ duration: reduce ? 0.05 : 0.28, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    <button
                      type="button"
                      className="lightbox-close"
                      onClick={close}
                      aria-label={chats.closeLabel}
                    >
                      <CloseIcon />
                    </button>

                    <div className="lightbox-photo-wrap chat-lightbox-photo-wrap">
                      {activeShot.placeholder ? (
                        <div className="chat-lightbox-placeholder">
                          <SeaLion variant="surprise" className="chat-lightbox-sealion" />
                          <p>The real screenshot goes here</p>
                          <span>I'll show it exactly as it is, with no edits.</span>
                        </div>
                      ) : (
                        <img
                          key={activeShot.src}
                          className="chat-lightbox-img"
                          src={activeShot.src}
                          alt={activeShot.alt}
                          draggable={false}
                        />
                      )}
                      {activeShot.placeholder ? (
                        <span className="sample-tag sample-tag--lightbox">{chats.placeholderTag}</span>
                      ) : null}
                    </div>

                    <div className="lightbox-info chat-lightbox-info">
                      <p className="lightbox-date">
                        <HeartIcon />
                        {activeShot.date}
                      </p>
                      <h3 className="lightbox-caption">{activeShot.caption}</h3>
                      <p className="lightbox-note">{activeShot.note}</p>

                      <div className="lightbox-footer">
                        <div className="lightbox-controls">
                          <button
                            type="button"
                            className="round-btn round-btn--light"
                            onClick={() => step(-1)}
                            aria-label={chats.previousLabel}
                          >
                            <ChevronLeftIcon />
                          </button>
                          <span className="lightbox-count">
                            {String((openIndex ?? 0) + 1).padStart(2, "0")}
                            <span>/</span>
                            {String(total).padStart(2, "0")}
                          </span>
                          <button
                            type="button"
                            className="round-btn round-btn--light"
                            onClick={() => step(1)}
                            aria-label={chats.nextLabel}
                          >
                            <ChevronRightIcon />
                          </button>
                        </div>
                        <p className="lightbox-hint">{chats.lightboxHint}</p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </section>
  );
}
