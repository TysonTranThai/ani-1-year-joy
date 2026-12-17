"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ReasonsContent } from "@/lib/types";
import { SectionHeading, WaxSeal } from "./Decor";
import { useBodyScrollLock, useDialogFocus, useHasMounted } from "./hooks";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  EnvelopeIcon,
  HeartIcon,
} from "./icons";

const ENVELOPE_VARIANTS = ["wine", "gingham", "blush", "cream", "rose", "plum"] as const;

function EnvelopeArt({
  variant,
  compact = false,
}: {
  variant: (typeof ENVELOPE_VARIANTS)[number];
  compact?: boolean;
}) {
  return (
    <span className={`env-art env-art--${variant} ${compact ? "env-art--compact" : ""}`}>
      <span className="env-flap" />
      <span className="env-left" />
      <span className="env-right" />
      <span className="env-bottom" />
      <svg className="env-lines" viewBox="0 0 400 270" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 L200 142 L400 0" />
        <path d="M0 270 L160 148" />
        <path d="M400 270 L240 148" />
        <path d="M86 86 C132 68 268 68 314 86" />
      </svg>
      <span className="env-seal">
        <HeartIcon />
      </span>
    </span>
  );
}

export default function ReasonsSection({ reasons }: { reasons: ReasonsContent }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const mounted = useHasMounted();
  const reduce = useReducedMotion();
  const total = reasons.items.length;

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

  const activeItem = openIndex !== null ? reasons.items[openIndex] : null;
  const activeVariant = openIndex !== null ? ENVELOPE_VARIANTS[openIndex % ENVELOPE_VARIANTS.length] : "wine";

  return (
    <section id="reasons" className="reasons-section" aria-labelledby="reasons-title">
      <div className="reasons-dots" aria-hidden="true" />
      <div className="container reasons-container">
        <SectionHeading
          id="reasons-title"
          eyebrow={reasons.eyebrow}
          title={reasons.title}
          subtitle={reasons.subtitle}
        >
          {reasons.placeholder ? <span className="sample-chip">Sample notes</span> : null}
        </SectionHeading>

        <p className="reasons-hint">
          <EnvelopeIcon />
          <span>{reasons.hint}</span>
        </p>

        <div className="reasons-grid">
          {reasons.items.map((item, index) => {
            const variant = ENVELOPE_VARIANTS[index % ENVELOPE_VARIANTS.length];
            return (
              <button
                key={item.id}
                type="button"
                className={`reason-card env-card--${variant}`}
                onClick={() => setOpenIndex(index)}
                aria-label={`Open reason ${index + 1}: ${item.title}`}
              >
                <span className="reason-env-stage" aria-hidden="true">
                  <EnvelopeArt variant={variant} />
                  <span className="reason-env-shadow" />
                </span>
                <span className="reason-card-foot">
                  <span className="reason-card-number">No. {String(index + 1).padStart(2, "0")}</span>
                  <span className="reason-card-open">
                    Open
                    <ArrowRightIcon />
                  </span>
                </span>
                {item.placeholder ? <span className="reason-sample-tag">Sample</span> : null}
              </button>
            );
          })}
        </div>
      </div>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {openIndex !== null && activeItem ? (
                <motion.div
                  key="reason-modal"
                  className="reason-modal"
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
                    className={`reason-modal-stage env-card--${activeVariant}`}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Reason ${openIndex + 1} of ${total}: ${activeItem.title}`}
                    tabIndex={-1}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
                    transition={{ duration: reduce ? 0.05 : 0.26, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    <button
                      type="button"
                      className="reason-modal-close"
                      onClick={close}
                      aria-label={reasons.closeLabel}
                    >
                      <CloseIcon />
                    </button>

                    <span className="reason-modal-pocket" aria-hidden="true">
                      <span className="reason-modal-pocket-fold reason-modal-pocket-fold--left" />
                      <span className="reason-modal-pocket-fold reason-modal-pocket-fold--right" />
                    </span>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.article
                        key={activeItem.id}
                        className="reason-note-paper"
                        initial={
                          reduce
                            ? { opacity: 0 }
                            : { opacity: 0, rotateX: -78, y: 46, scaleY: 0.55 }
                        }
                        animate={
                          reduce
                            ? { opacity: 1 }
                            : { opacity: 1, rotateX: 0, y: 0, scaleY: 1 }
                        }
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : { opacity: 0, rotateX: -62, y: 30, scaleY: 0.68, transition: { duration: 0.2 } }
                        }
                        transition={
                          reduce
                            ? { duration: 0.05 }
                            : { type: "spring", stiffness: 170, damping: 21, mass: 0.9 }
                        }
                        style={{ transformOrigin: "top center" }}
                      >
                        <div className="reason-note-top">
                          <span className="reason-note-index">
                            Envelope {String((openIndex ?? 0) + 1).padStart(2, "0")}
                            <span> of {String(total).padStart(2, "0")}</span>
                          </span>
                          {activeItem.placeholder ? (
                            <span className="sample-chip sample-chip--small">Sample note</span>
                          ) : null}
                        </div>

                        <span className="reason-note-flap-line" aria-hidden="true" />
                        <h3 className="reason-note-title">{activeItem.title}</h3>
                        <p className="reason-note-text">{activeItem.note}</p>

                        <div className="reason-note-sign" aria-hidden="true">
                          <span />
                          <HeartIcon />
                          <span />
                        </div>

                        <span className="reason-note-crease reason-note-crease--top" aria-hidden="true" />
                        <span className="reason-note-crease reason-note-crease--bottom" aria-hidden="true" />
                        <WaxSeal className="reason-note-seal" size={66}>
                          <HeartIcon />
                        </WaxSeal>
                      </motion.article>
                    </AnimatePresence>

                    <div className="reason-modal-controls">
                      <button
                        type="button"
                        className="reason-nav-btn"
                        onClick={() => step(-1)}
                        aria-label={reasons.previousLabel}
                      >
                        <ChevronLeftIcon />
                        <span>{reasons.previousLabel}</span>
                      </button>
                      <div className="reason-modal-dots" aria-hidden="true">
                        {reasons.items.map((item, index) => (
                          <span key={item.id} className={index === openIndex ? "is-active" : ""} />
                        ))}
                      </div>
                      <button
                        type="button"
                        className="reason-nav-btn"
                        onClick={() => step(1)}
                        aria-label={reasons.nextLabel}
                      >
                        <span>{reasons.nextLabel}</span>
                        <ChevronRightIcon />
                      </button>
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
