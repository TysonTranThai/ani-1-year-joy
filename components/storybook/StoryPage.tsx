"use client";

import { assetPath } from "@/lib/asset-path";
import type { StoryFinale, StoryPage as StoryPageType, StoryPhoto } from "@/lib/storybook";
import SeaLion from "../SeaLion";
import { ArrowRightIcon, FlowerIcon, HeartIcon, SparkleIcon } from "../icons";

interface StoryPageProps {
  page: StoryPageType;
  finale: StoryFinale;
  onFinishStory: () => void;
  onOpenZoom?: (photo: StoryPhoto) => void;
}

function Photo({
  photo,
  className = "",
  tape = false,
}: {
  photo: StoryPhoto;
  className?: string;
  tape?: boolean;
}) {
  return (
    <figure
      className={`story-photo ${className}`.trim()}
      data-ratio={photo.ratio ?? "portrait"}
      data-uncropped={photo.uncropped ? "true" : undefined}
    >
      {tape ? <span className="story-photo-tape" aria-hidden="true" /> : null}
      <img src={photo.src} alt={photo.alt} loading="eager" decoding="async" draggable={false} />
    </figure>
  );
}

function TextBlock({ page }: { page: StoryPageType }) {
  if (page.text.length === 0) return null;
  return (
    <div className="story-text">
      {page.text.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function HeartNote({ children, center = false }: { children: string; center?: boolean }) {
  return (
    <p className={`story-note ${center ? "story-note--center" : ""}`.trim()}>
      <HeartIcon />
      <span>{children}</span>
    </p>
  );
}

function FinalePage({
  page,
  finale,
  onFinishStory,
}: {
  page: StoryPageType;
  finale: StoryFinale;
  onFinishStory: () => void;
}) {
  return (
    <div className="story-page story-page--finale story-tone--rose">
      <div className="story-finale-petals" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className={`story-finale-petal story-finale-petal--${index + 1}`} />
        ))}
      </div>
      <img
        className="story-finale-bouquet"
        src={assetPath("/images/bouquet.webp")}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      <div className="story-finale-sealion" aria-hidden="true">
        <SeaLion variant="finale" />
      </div>
      <div className="story-page-inner story-finale-inner">
        <p className="story-finale-date">{finale.date}</p>
        <h2 className="story-finale-title">{finale.title}</h2>
        <span className="story-title-rule" aria-hidden="true" />
        <div className="story-finale-copy">
          {page.text.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          <p className="story-finale-line">{finale.finalLine}</p>
          <p className="story-finale-sign">— {finale.signature}</p>
        </div>
        <button type="button" className="story-btn story-btn--primary story-finale-next" onClick={onFinishStory}>
          {finale.nextLabel}
          <ArrowRightIcon />
        </button>
      </div>
    </div>
  );
}

export default function StoryPage({ page, finale, onFinishStory, onOpenZoom }: StoryPageProps) {
  const tone = `story-tone--${page.tone ?? "cream"}`;

  if (page.isFinale) {
    return <FinalePage page={page} finale={finale} onFinishStory={onFinishStory} />;
  }

  if (page.layout === "title") {
    return (
      <div className={`story-page story-page--title ${tone}`}>
        <img
          className="story-title-bouquet"
          src={assetPath("/images/bouquet.webp")}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
        <div className="story-title-inner">
          <span className="story-title-ornament" aria-hidden="true">
            <HeartIcon />
          </span>
          <h2 className="story-book-title">{page.title}</h2>
          <span className="story-title-rule" aria-hidden="true" />
          {page.text[0] ? <p className="story-book-subtitle">{page.text[0]}</p> : null}
          {page.note ? <p className="story-book-dedication">{page.note}</p> : null}
          <span className="story-title-sprig" aria-hidden="true">
            <FlowerIcon />
          </span>
          {page.date ? <p className="story-book-date">{page.date}</p> : null}
        </div>
        <span className="story-title-seal" aria-hidden="true">
          <HeartIcon />
        </span>
        <span className="story-title-corner story-title-corner--tl" aria-hidden="true" />
        <span className="story-title-corner story-title-corner--br" aria-hidden="true" />
      </div>
    );
  }

  if (page.layout === "intro") {
    return (
      <div className={`story-page story-page--intro ${tone}`}>
        <span className="story-intro-flower" aria-hidden="true">
          <FlowerIcon />
        </span>
        <div className="story-page-inner story-intro-inner">
          <span className="story-intro-mark" aria-hidden="true">
            <SparkleIcon />
          </span>
          <div className="story-intro-lines">
            {page.text.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          {page.note ? <p className="story-intro-note">{page.note}</p> : null}
          <div className="story-intro-sealion" aria-hidden="true">
            <SeaLion variant="letter" />
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "chat" && page.photos[0]) {
    const photo = page.photos[0];
    return (
      <div className={`story-page story-page--chat ${tone}`}>
        <div className="story-page-inner story-chat-inner">
          <p className="story-chat-copy">{page.text.join(" ")}</p>
          <div className="story-chat-body">
            <div className="story-phone-wrap">
              <button
                type="button"
                className="story-phone"
                onClick={() => onOpenZoom?.(photo)}
                aria-label="Open chat screenshot larger"
              >
                <span className="story-phone-notch" aria-hidden="true" />
                <img src={photo.src} alt={photo.alt} loading="eager" decoding="async" draggable={false} />
              </button>
            </div>
            {page.bubbles?.length ? (
              <div className="story-bubbles" aria-label="Real messages from our conversation">
                {page.bubbles.map((bubble, index) => (
                  <p key={`${index}-${bubble.text}`} className={`story-bubble story-bubble--${bubble.side}`}>
                    {bubble.text}
                  </p>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "letter") {
    return (
      <div className={`story-page story-page--letter ${tone}`}>
        <img
          className="story-page-bouquet"
          src={assetPath("/images/bouquet.webp")}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
        <div className="story-page-inner story-letter-inner">
          {page.date ? <p className="story-date-line story-date-line--center">{page.date}</p> : null}
          {page.title ? <h2 className="story-letter-title">{page.title}</h2> : null}
          <div className="story-letter-lines">
            {page.text.map((paragraph, index) => (
              <p key={index} className="story-hand">
                {paragraph}
              </p>
            ))}
          </div>
          <span className="story-seal" aria-hidden="true">
            <HeartIcon />
          </span>
          {page.note ? <HeartNote center>{page.note}</HeartNote> : null}
          <div className="story-letter-sealion" aria-hidden="true">
            <SeaLion variant="letter" />
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "portrait") {
    return (
      <div className={`story-page story-page--portrait ${tone}`}>
        <div className="story-page-inner story-portrait-inner">
          <div className="story-copy-block story-copy-block--center">
            {page.date ? <p className="story-date-line">{page.date}</p> : null}
            <TextBlock page={page} />
          </div>
          {page.photos[0] ? (
            <Photo photo={page.photos[0]} className="story-photo--portrait-main" tape />
          ) : null}
          {page.note ? <HeartNote center>{page.note}</HeartNote> : null}
        </div>
      </div>
    );
  }

  if (page.layout === "letter-photos") {
    return (
      <div className={`story-page story-page--letter-photos ${tone}`}>
        <div className="story-page-inner story-letter-photos-inner">
          <div className="story-copy-block">
            {page.date ? <p className="story-date-line">{page.date}</p> : null}
            <TextBlock page={page} />
            {page.note ? <HeartNote>{page.note}</HeartNote> : null}
          </div>
          <div className="story-photo-pair story-photo-pair--landscape">
            {page.photos.map((photo, index) => (
              <Photo
                key={photo.src}
                photo={photo}
                tape={index === 0}
                className={`story-photo--duo story-photo--pair-${index}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "duo") {
    return (
      <div className={`story-page story-page--duo ${tone}`}>
        <div className="story-page-inner story-duo-inner">
          <div className="story-copy-block">
            {page.date ? <p className="story-date-line">{page.date}</p> : null}
            <TextBlock page={page} />
            {page.note ? (
              <HeartNote center={page.text.length === 0 && !page.date}>{page.note}</HeartNote>
            ) : null}
          </div>
          <div className="story-photo-pair">
            {page.photos.map((photo, index) => (
              <Photo
                key={photo.src}
                photo={photo}
                tape={index === 0}
                className={`story-photo--duo story-photo--pair-${index}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "trio") {
    return (
      <div className={`story-page story-page--trio ${tone}`}>
        <div className="story-page-inner story-trio-inner">
          {page.note ? <HeartNote center>{page.note}</HeartNote> : null}
          <div className="story-trio" data-count={page.photos.length}>
            {page.photos.map((photo, index) => (
              <Photo
                key={photo.src}
                photo={photo}
                tape={index === 0}
                className={`story-photo--trio story-photo--trio-${index}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "moodboard") {
    return (
      <div className={`story-page story-page--moodboard ${tone}`}>
        <div className="story-page-inner story-moodboard-inner">
          {page.note ? <HeartNote center>{page.note}</HeartNote> : null}
          <div className="story-moodboard" data-count={page.photos.length}>
            {page.photos.map((photo, index) => (
              <Photo
                key={photo.src}
                photo={photo}
                tape={index === 0}
                className={`story-photo--mood story-photo--mood-${index}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (page.layout === "keepsakes") {
    return (
      <div className={`story-page story-page--keepsakes ${tone}`}>
        <div className="story-page-inner story-keepsakes-inner">
          {page.note ? <HeartNote center>{page.note}</HeartNote> : null}
          <div className="story-keepsakes-photos">
            {page.photos.map((photo, index) => (
              <Photo
                key={photo.src}
                photo={photo}
                tape={index === 1}
                className={`story-photo--keep story-photo--keep-${index}`}
              />
            ))}
          </div>
          <span className="story-doodle story-doodle--heart" aria-hidden="true">
            <HeartIcon />
          </span>
        </div>
      </div>
    );
  }

  if (page.layout === "strips") {
    return (
      <div className={`story-page story-page--strips ${tone}`}>
        <div className="story-page-inner story-strips-inner">
          <div className="story-strips">
            {page.photos.map((photo, index) => (
              <Photo
                key={photo.src}
                photo={photo}
                tape={index !== 1}
                className={`story-photo--strip story-photo--strip-${index}`}
              />
            ))}
          </div>
          <span className="story-strips-heart" aria-hidden="true">
            <HeartIcon />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`story-page story-page--duo ${tone}`}>
      <div className="story-page-inner story-duo-inner">
        <div className="story-copy-block">
          <TextBlock page={page} />
          {page.note ? <HeartNote>{page.note}</HeartNote> : null}
        </div>
        <div className="story-photo-pair">
          {page.photos.map((photo, index) => (
            <Photo key={photo.src} photo={photo} className={`story-photo--duo story-photo--pair-${index}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
