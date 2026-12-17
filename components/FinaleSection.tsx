"use client";

import type { CSSProperties } from "react";
import { assetPath } from "@/lib/asset-path";
import type { FinaleContent } from "@/lib/types";
import { WaxSeal } from "./Decor";
import FloralHeart from "./FloralHeart";
import SeaLion from "./SeaLion";
import { ReplayIcon, SparkleIcon } from "./icons";

const STARS: Array<{ left: string; top: string; size: number; delay: number; duration: number }> = [
  { left: "6%", top: "12%", size: 3, delay: 0, duration: 3.8 },
  { left: "14%", top: "28%", size: 2, delay: 1.2, duration: 4.6 },
  { left: "22%", top: "8%", size: 2.5, delay: 0.6, duration: 4.1 },
  { left: "31%", top: "20%", size: 2, delay: 2.1, duration: 5 },
  { left: "42%", top: "6%", size: 3, delay: 0.9, duration: 4.4 },
  { left: "56%", top: "11%", size: 2, delay: 1.8, duration: 3.6 },
  { left: "67%", top: "19%", size: 2.6, delay: 0.4, duration: 4.8 },
  { left: "78%", top: "7%", size: 2, delay: 1.5, duration: 4.2 },
  { left: "88%", top: "22%", size: 3, delay: 2.4, duration: 5.2 },
  { left: "94%", top: "38%", size: 2.2, delay: 0.2, duration: 4.5 },
  { left: "9%", top: "48%", size: 2.2, delay: 1.1, duration: 4.9 },
  { left: "17%", top: "66%", size: 2.6, delay: 2.7, duration: 4.3 },
  { left: "5%", top: "78%", size: 2, delay: 0.7, duration: 5.1 },
  { left: "84%", top: "58%", size: 2.4, delay: 1.9, duration: 4.7 },
  { left: "93%", top: "72%", size: 2.8, delay: 0.5, duration: 4 },
  { left: "76%", top: "82%", size: 2, delay: 2.3, duration: 5.3 },
];

const PETALS = Array.from({ length: 12 }, (_, index) => index);

export default function FinaleSection({
  finale,
  partnerName,
  onReplay,
}: {
  finale: FinaleContent;
  partnerName: string;
  onReplay: () => void;
}) {
  return (
    <section id="finale" className="finale-section" aria-labelledby="finale-title">
      <div className="finale-stars" aria-hidden="true">
        {STARS.map((star, index) => (
          <span
            key={index}
            className="finale-star"
            style={
              {
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: `${star.delay}s`,
                animationDuration: `${star.duration}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="finale-petals" aria-hidden="true">
        {PETALS.map((index) => (
          <span key={index} className={`finale-petal finale-petal--${index + 1}`} />
        ))}
      </div>

      <img
        className="finale-bouquet"
        src={assetPath("/images/bouquet.webp")}
        alt=""
        aria-hidden="true"
        loading="lazy"
        draggable={false}
      />
      <div className="finale-sealion-stage" aria-hidden="true">
        <span className="finale-sealion-note">Happy anniversary, {partnerName}! ♡</span>
        <SeaLion variant="finale" />
      </div>

      <div className="container finale-inner">
        <p className="finale-eyebrow">
          <SparkleIcon />
          <span>{finale.eyebrow}</span>
          <SparkleIcon />
        </p>

        <FloralHeart date={finale.dateDisplay} caption={finale.dateCaption} />

        <h2 id="finale-title" className="finale-title">
          {finale.title}
        </h2>

        {finale.placeholder ? (
          <span className="sample-chip sample-chip--light finale-sample">Sample finale</span>
        ) : null}

        <p className="finale-message">{finale.message}</p>

        <p className="finale-promise">
          <span aria-hidden="true">—</span> {finale.promiseLine} <span aria-hidden="true">—</span>
        </p>

        <p className="finale-line">{finale.finalLine}</p>

        <p className="finale-signature">{finale.signature}</p>

        <div className="finale-seal-row">
          <WaxSeal size={48} />
          <span>{finale.sealText}</span>
          <WaxSeal size={48} />
        </div>

        <button type="button" className="btn btn--outline-cream finale-replay" onClick={onReplay}>
          <ReplayIcon />
          {finale.replayLabel}
        </button>

        <div className="finale-sealion-inline" aria-hidden="true">
          <span className="finale-sealion-inline-note">Happy anniversary, {partnerName}! ♡</span>
          <SeaLion variant="finale" />
        </div>
      </div>

      <div className="finale-bottom-fade" aria-hidden="true" />
    </section>
  );
}
