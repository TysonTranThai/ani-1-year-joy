import type { FiveDaysContent } from "@/lib/types";
import { SectionHeading } from "./Decor";
import SeaLion from "./SeaLion";
import { EnvelopeIcon, HeartIcon, SparkleIcon } from "./icons";

const BETWEEN_DAYS = ["Dec 14", "Dec 15", "Dec 16", "Dec 17", "Dec 18"];

export default function FiveDaysSection({ fiveDays }: { fiveDays: FiveDaysContent }) {
  return (
    <section id="five-days" className="five-days-section" aria-labelledby="five-days-title">
      <div className="five-days-dots" aria-hidden="true" />

      <div className="container">
        <SectionHeading
          id="five-days-title"
          eyebrow={fiveDays.eyebrow}
          title={fiveDays.title}
          subtitle={fiveDays.subtitle}
        />

        <div className="five-days-stage">
          <article className="five-days-card five-days-card--start">
            <span className="washi-tape washi-tape--tan five-days-tape" aria-hidden="true" />
            <p className="five-days-card-date">
              <HeartIcon />
              {fiveDays.startDate}
            </p>
            <h3>{fiveDays.startTitle}</h3>
            <p>{fiveDays.startText}</p>
          </article>

          <div className="five-days-middle" aria-hidden="true">
            <span className="five-days-thread" />
            <div className="five-days-big">
              <strong>5</strong>
              <span>days</span>
            </div>
            <div className="five-days-mini-dates">
              {BETWEEN_DAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <SeaLion variant="letter" className="five-days-sealion" />
          </div>

          <article className="five-days-card five-days-card--end">
            <span className="washi-tape washi-tape--rose five-days-tape" aria-hidden="true" />
            <p className="five-days-card-date">
              <EnvelopeIcon />
              {fiveDays.endDate}
            </p>
            <h3>{fiveDays.endTitle}</h3>
            <p>{fiveDays.endText}</p>
          </article>
        </div>

        <div className="five-days-bridge">
          <span className="five-days-bridge-mark" aria-hidden="true">
            <SparkleIcon />
          </span>
          <h3>{fiveDays.bridgeTitle}</h3>
          <p>{fiveDays.bridgeText}</p>
          <p className="five-days-note">{fiveDays.note}</p>
        </div>
      </div>
    </section>
  );
}
