"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { assetPath } from "@/lib/asset-path";
import type { AlbumContent, PhotoItem } from "@/lib/types";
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

export default function AlbumSection({
  album,
  partnerName,
}: {
  album: AlbumContent;
  partnerName: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const mounted = useHasMounted();
  const reduce = useReducedMotion();
  const total = album.photos.length;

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

  const activePhoto: PhotoItem | null = openIndex !== null ? album.photos[openIndex] : null;

  return (
    <section id="album" className="album-section" aria-labelledby="album-title">
      <div className="album-watermark" aria-hidden="true">
        <HeartIcon />
      </div>

      <div className="container">
        <SectionHeading id="album-title" eyebrow={album.eyebrow} title={album.title} subtitle={album.subtitle} />

        <div className="album-layout">
          <aside className="album-aside">
            <div className="album-cover" aria-hidden="true">
              <div className="album-cover-spine" />
              <div className="album-cover-frame">
                <span className="album-cover-stitch" />
                <img src={assetPath("/images/bouquet.webp")} alt="" className="album-cover-bouquet" draggable={false} />
                <p className="album-cover-script">{partnerName}&apos;s</p>
                <p className="album-cover-serif">Scrapbook</p>
                <span className="album-cover-heart">
                  <HeartIcon />
                </span>
              </div>
              <p className="album-cover-caption">{album.coverCaption}</p>
            </div>

            <SeaLion variant="album" className="album-sealion" />

            <div className="album-aside-note">
              <span className="washi-tape washi-tape--tan album-note-tape" aria-hidden="true" />
              <p>{album.coverNote}</p>
              <div className="album-aside-meta">
                <ImageIcon />
                <span>
                  {total} {total === 1 ? "photo" : "photos"} in here
                </span>
              </div>
            </div>

            <div className="album-photo-pile" aria-hidden="true">
              <span className="album-pile-card album-pile-card--one" />
              <span className="album-pile-card album-pile-card--two" />
              <span className="album-pile-card album-pile-card--three">
                <SparkleIcon />
              </span>
            </div>
          </aside>

          <div className="album-collage">
            {album.photos.map((photo, index) => {
              const isWide = index === 0 || (total > 2 && index === total - 1);
              return (
              <figure
                key={photo.id}
                className={`polaroid ${isWide ? "polaroid--wide" : ""}`}
              >
                <button
                  type="button"
                  className="polaroid-btn"
                  onClick={() => setOpenIndex(index)}
                  aria-label={`Open photo ${index + 1} of ${total}`}
                >
                  <span className="washi-tape washi-tape--tape polaroid-tape" aria-hidden="true" />
                  <span className={`polaroid-photo ${isWide ? "polaroid-photo--wide" : ""}`}>
                    {photo.placeholder ? (
                      <span
                        className={`photo-placeholder photo-placeholder--${(index % 3) + 1}`}
                        role="img"
                        aria-label={photo.alt}
                      >
                        <span className="photo-placeholder-gingham" aria-hidden="true" />
                        <SeaLion
                          variant={index % 2 === 0 ? "letter" : "album"}
                          className="photo-placeholder-sealion"
                        />
                        <span className="photo-placeholder-copy">
                          <span className="photo-placeholder-script">our photo goes here</span>
                          <span className="photo-placeholder-small">Coming soon</span>
                        </span>
                      </span>
                    ) : (
                      <img
                        className={/photo-booth-strip|collage-of-us|handwritten-print/.test(photo.src) ? "polaroid-img--contain" : undefined}
                        src={photo.src}
                        alt={photo.alt}
                        loading={index < 2 ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                      />
                    )}
                    {photo.placeholder ? (
                      <span className="sample-tag">{album.placeholderTag}</span>
                    ) : null}
                    <span className="polaroid-zoom" aria-hidden="true">
                      <ImageIcon />
                    </span>
                  </span>
                </button>
              </figure>
              );
            })}
          </div>
        </div>
      </div>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {openIndex !== null && activePhoto ? (
                <motion.div
                  key="album-lightbox"
                  className="lightbox"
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
                    className="lightbox-card lightbox-card--album"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Photo ${openIndex + 1} of ${total}`}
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
                      aria-label={album.closeLabel}
                    >
                      <CloseIcon />
                    </button>

                    <div className="lightbox-photo-wrap">
                      {activePhoto.placeholder ? (
                        <div className="photo-placeholder photo-placeholder--lightbox" role="img" aria-label={activePhoto.alt}>
                          <SeaLion variant="album" className="photo-placeholder-sealion" />
                          <span className="photo-placeholder-copy">
                            <span className="photo-placeholder-script">our photo goes here</span>
                            <span className="photo-placeholder-small">Coming soon</span>
                          </span>
                        </div>
                      ) : (
                        <img
                          key={activePhoto.src}
                          src={activePhoto.src}
                          alt={activePhoto.alt}
                          draggable={false}
                        />
                      )}
                      {activePhoto.placeholder ? (
                        <span className="sample-tag sample-tag--lightbox">{album.placeholderTag}</span>
                      ) : null}
                    </div>

                    <div className="lightbox-info lightbox-info--album">
                      <div className="lightbox-controls">
                        <button
                          type="button"
                          className="round-btn round-btn--light"
                          onClick={() => step(-1)}
                          aria-label="Previous photo"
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
                          aria-label="Next photo"
                        >
                          <ChevronRightIcon />
                        </button>
                      </div>
                      <p className="lightbox-hint">{album.lightboxHint}</p>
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
