import type { FirstsContent } from "@/lib/types";
import { SectionHeading } from "./Decor";
import { HeartIcon } from "./icons";

export default function FirstsSection({ firsts }: { firsts: FirstsContent }) {
  return (
    <section id="firsts" className="firsts-section" aria-labelledby="firsts-title">
      <div className="container">
        <SectionHeading
          id="firsts-title"
          eyebrow={firsts.eyebrow}
          title={firsts.title}
          subtitle={firsts.subtitle}
        />

        <div className="firsts-grid">
          {firsts.items.map((item, index) => (
            <article className={`firsts-card firsts-card--${index + 1}`} key={item.id}>
              <span
                className={`washi-tape ${index % 2 === 0 ? "washi-tape--rose" : "washi-tape--tan"} firsts-tape`}
                aria-hidden="true"
              />
              <figure className="firsts-photo">
                <img
                  src={item.photo.src}
                  alt={item.photo.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </figure>

              <div className="firsts-copy">
                <div className="firsts-meta">
                  <span className="firsts-label">{item.label}</span>
                  <span className="firsts-date">{item.date}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>

              <span className="firsts-stamp" aria-hidden="true">
                <HeartIcon />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
