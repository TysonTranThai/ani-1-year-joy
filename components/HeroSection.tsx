import { assetPath } from "@/lib/asset-path";
import type { SiteContentDocument } from "@/lib/types";
import Countdown from "./Countdown";
import SeaLion from "./SeaLion";
import { ArrowDownIcon, ArrowRightIcon, EnvelopeIcon, HeartIcon, SparkleIcon } from "./icons";

interface HeroSectionProps {
  content: SiteContentDocument;
  hasPlaceholders: boolean;
}

export default function HeroSection({ content, hasPlaceholders }: HeroSectionProps) {
  const { site, hero } = content;
  const photosMissing = content.album.placeholder || content.beginning.placeholder || content.firsts.placeholder;
  const chatsMissing = content.chats.placeholder;
  const placeholderNotice =
    photosMissing && chatsMissing
      ? "A few photos and our chat screenshots are still on the way."
      : chatsMissing
        ? "Our Instagram screenshots are still on the way."
        : "A few photos are still on the way.";

  return (
    <section id="top" className="hero-section" aria-labelledby="hero-title">
      <div className="hero-dots" aria-hidden="true" />

      <img
        className="hero-bouquet"
        src={assetPath("/images/bouquet.webp")}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <SeaLion variant="surprise" className="hero-sealion" />

      <div className="container hero-inner">
        {hasPlaceholders ? (
          <div className="sample-banner" role="note">
            <span className="sample-banner-icon" aria-hidden="true">
              <SparkleIcon />
            </span>
            <span className="sample-banner-text">{placeholderNotice}</span>
          </div>
        ) : null}

        <p className="hero-eyebrow">
          <span className="hero-eyebrow-line" aria-hidden="true" />
          {hero.eyebrow}
          <span className="hero-eyebrow-line" aria-hidden="true" />
        </p>

        <div className="hero-title-wrap">
          <span className="hero-script">{hero.scriptLine}</span>
          <h1 id="hero-title" className="hero-title">
            {hero.titleLine}
          </h1>
          <svg
            className="hero-flourish"
            viewBox="0 0 360 34"
            fill="none"
            aria-hidden="true"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              d="M6 19C58 6 110 6 154 17C134 19 124 28 138 29C152 30 163 20 180 15C199 20 210 30 224 29C238 28 228 19 208 17C252 6 304 6 354 19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M180 9C176 13 176 19 180 23C184 19 184 13 180 9Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="hero-date-ribbon">
          <span className="hero-ribbon-tail hero-ribbon-tail--left" aria-hidden="true" />
          <span className="hero-ribbon-main">
            <HeartIcon />
            {hero.dateRibbon}
            <HeartIcon />
          </span>
          <span className="hero-ribbon-tail hero-ribbon-tail--right" aria-hidden="true" />
        </div>

        <p className="hero-intro">{hero.intro}</p>

        <p className="hero-for">
          For <strong>{site.partnerName},</strong> from {site.fromName}
          <HeartIcon aria-hidden="true" />
        </p>

        <Countdown
          dateISO={site.anniversaryDate}
          title={hero.countdownTitle}
          subtitle={hero.countdownSubtitle}
          duringTitle={hero.duringTitle}
          duringMessage={hero.duringMessage}
          afterTitle={hero.afterTitle}
          afterMessage={hero.afterMessage}
        />

        <div className="hero-actions">
          <a href="#story" className="btn btn--wine">
            <EnvelopeIcon />
            {hero.primaryCta}
          </a>
          <a href="#album" className="btn btn--outline-wine">
            {hero.secondaryCta}
            <ArrowRightIcon />
          </a>
        </div>

        <div className="hero-curios-mobile" aria-hidden="true">
          <img src={assetPath("/images/bouquet.webp")} alt="" draggable={false} />
          <p>{hero.note}</p>
          <SeaLion variant="surprise" className="hero-mobile-sealion" />
        </div>

        <p className="hero-note-desktop">{hero.note}</p>

        <a href="#story" className="hero-scroll">
          <span>{hero.scrollHint}</span>
          <span className="hero-scroll-ring" aria-hidden="true">
            <ArrowDownIcon />
          </span>
        </a>
      </div>

      <div className="gingham-band hero-bottom-band" aria-hidden="true" />
    </section>
  );
}
