import type { CSSProperties } from "react";
import type { NightContent } from "@/lib/types";
import { SectionHeading } from "./Decor";
import SeaLion from "./SeaLion";
import { HeartIcon, SparkleIcon } from "./icons";

const STARS: Array<{ left: string; top: string; size: number; delay: number }> = [
  { left: "6%", top: "14%", size: 3, delay: 0 },
  { left: "16%", top: "32%", size: 2, delay: 1.1 },
  { left: "25%", top: "10%", size: 2.5, delay: 2.2 },
  { left: "38%", top: "24%", size: 2, delay: 0.7 },
  { left: "52%", top: "8%", size: 3, delay: 1.8 },
  { left: "66%", top: "27%", size: 2, delay: 2.7 },
  { left: "78%", top: "12%", size: 2.8, delay: 0.4 },
  { left: "90%", top: "34%", size: 2, delay: 1.4 },
  { left: "9%", top: "70%", size: 2.2, delay: 2.1 },
  { left: "84%", top: "72%", size: 3, delay: 0.9 },
  { left: "30%", top: "84%", size: 2, delay: 1.6 },
  { left: "70%", top: "88%", size: 2.2, delay: 2.5 },
];

export default function NightSection({ night }: { night: NightContent }) {
  return (
    <section id="night" className="night-section" aria-labelledby="night-title">
      <div className="gingham-band gingham-band--wine night-band-top" aria-hidden="true" />
      <div className="night-glow" aria-hidden="true" />
      <div className="night-stars" aria-hidden="true">
        {STARS.map((star, index) => (
          <span
            key={index}
            className="night-star"
            style={
              {
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: `${star.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="container night-container">
        <SectionHeading
          id="night-title"
          eyebrow={night.eyebrow}
          title={night.title}
          subtitle={night.subtitle}
          light
        />

        <div className="night-layout">
          <div className="night-window" aria-hidden="true">
            <div className="night-window-sky">
              <span className="night-moon" />
              <span className="night-window-star night-window-star--one" />
              <span className="night-window-star night-window-star--two" />
              <span className="night-window-star night-window-star--three" />
            </div>
            <div className="night-window-sill">
              <p className="night-window-note">
                {night.whenLabel}
                <strong>{night.whenText}</strong>
              </p>
              <SeaLion variant="finale" className="night-sealion" />
            </div>
            <span className="night-window-curtain night-window-curtain--left" />
            <span className="night-window-curtain night-window-curtain--right" />
          </div>

          <article className="night-letter">
            <span className="washi-tape washi-tape--rose night-tape" aria-hidden="true" />
            <p className="night-kicker">
              <SparkleIcon />
              {night.whenLabel}
            </p>

            {night.paragraphs.map((paragraph, index) => (
              <p className="night-para" key={index}>
                {paragraph}
              </p>
            ))}

            <div className="night-ticket">
              <div className="night-ticket-main">
                <span>{night.ticketLabel}</span>
                <strong>{night.ticketTitle}</strong>
              </div>
              <span className="night-ticket-heart" aria-hidden="true">
                <HeartIcon />
              </span>
              <small>{night.ticketNote}</small>
            </div>

            <p className="night-closing">{night.closingNote}</p>
          </article>
        </div>
      </div>

      <div className="gingham-band gingham-band--wine night-band-bottom" aria-hidden="true" />
    </section>
  );
}
