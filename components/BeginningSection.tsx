import type { BeginningContent } from "@/lib/types";
import { SectionHeading } from "./Decor";
import SeaLion from "./SeaLion";
import { HeartIcon, SparkleIcon } from "./icons";

export default function BeginningSection({ beginning }: { beginning: BeginningContent }) {
  const [mainPhoto, ...smallPhotos] = beginning.photos;

  return (
    <section id="beginning" className="beginning-section" aria-labelledby="beginning-title">
      <div className="gingham-band beginning-band-top" aria-hidden="true" />

      <div className="container">
        <SectionHeading
          id="beginning-title"
          eyebrow={beginning.eyebrow}
          title={beginning.title}
          subtitle={beginning.subtitle}
        />

        <div className="beginning-layout">
          <div className="beginning-story">
            <span className="washi-tape washi-tape--tan beginning-tape" aria-hidden="true" />
            <p className="beginning-date">
              <SparkleIcon />
              {beginning.dateLabel}
            </p>
            {beginning.paragraphs.map((paragraph, index) => (
              <p className="beginning-para" key={index}>
                {paragraph}
              </p>
            ))}
            <p className="beginning-sign">
              <HeartIcon />
              {beginning.photoNote}
            </p>
            <SeaLion variant="letter" className="beginning-sealion" />
          </div>

          <div className="beginning-collage">
            {mainPhoto ? (
              <figure className="beginning-photo beginning-photo--main">
                <span className="washi-tape washi-tape--rose beginning-photo-tape" aria-hidden="true" />
                <img
                  src={mainPhoto.src}
                  alt={mainPhoto.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </figure>
            ) : null}

            {smallPhotos.map((photo, index) => (
              <figure
                className={`beginning-photo beginning-photo--small beginning-photo--small-${index + 1}`}
                key={photo.id}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className="gingham-band beginning-band-bottom" aria-hidden="true" />
    </section>
  );
}
