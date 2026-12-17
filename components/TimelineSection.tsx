import type { TimelineContent } from "@/lib/types";
import { MilestoneGlyph, PressedSprig, SectionHeading } from "./Decor";
import { HeartIcon } from "./icons";

export default function TimelineSection({ timeline }: { timeline: TimelineContent }) {
  return (
    <section id="story" className="story-section" aria-labelledby="story-title">
      <PressedSprig className="story-sprig story-sprig--left" />
      <PressedSprig className="story-sprig story-sprig--right" />

      <div className="container">
        <SectionHeading
          id="story-title"
          eyebrow={timeline.eyebrow}
          title={timeline.title}
          subtitle={timeline.subtitle}
        >
          {timeline.placeholder ? <span className="sample-chip">Sample moments</span> : null}
        </SectionHeading>

        <div className="timeline">
          <div className="timeline-line" aria-hidden="true" />

          {timeline.milestones.map((milestone, index) => (
            <div
              key={milestone.id}
              className={`timeline-row ${index % 2 === 0 ? "timeline-row--left" : "timeline-row--right"}`}
            >
              <div className="timeline-node" aria-hidden="true">
                <span className="timeline-node-ring">
                  <MilestoneGlyph icon={milestone.icon} />
                </span>
              </div>

              <article className="timeline-card">
                <span
                  className={`washi-tape timeline-tape ${index % 2 === 0 ? "washi-tape--tan" : "washi-tape--rose"}`}
                  aria-hidden="true"
                />
                <div className="timeline-card-top">
                  <span className="timeline-date">{milestone.date}</span>
                  {milestone.placeholder ? (
                    <span className="sample-chip sample-chip--small">Sample moment</span>
                  ) : null}
                </div>
                <h3 className="timeline-title">{milestone.title}</h3>
                <p className="timeline-text">{milestone.text}</p>
                <span className="timeline-card-corner" aria-hidden="true">
                  <HeartIcon filled={false} />
                </span>
              </article>
            </div>
          ))}

          <div className="timeline-end">
            <span className="timeline-end-badge" aria-hidden="true">
              <HeartIcon />
            </span>
            <p>{timeline.closingNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
