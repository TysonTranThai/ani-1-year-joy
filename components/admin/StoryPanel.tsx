"use client";

import { isMilestoneIcon, milestoneIcons } from "@/lib/schema";
import type { MilestoneIcon } from "@/lib/types";
import type { EditorPanelProps } from "./types";
import { makeId } from "./types";
import { AddButton, Field, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";

const ICON_LABELS: Record<MilestoneIcon, string> = {
  spark: "Sparkle — a beginning",
  heart: "Heart — a favorite memory",
  flower: "Flower — a soft moment",
  coffee: "Coffee cup — an everyday ritual",
  camera: "Camera — a trip or photo",
  star: "Star — a night to remember",
  home: "Home — feeling at home",
  ring: "Ring — a promise",
};

export function StoryPanel({ content, update }: EditorPanelProps) {
  const { timeline } = content;

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="Page four"
        title="Our story timeline"
        description="Your real story: December 13 at the Christmas fair, the confession five days later, your first date on December 19, your first hug and kiss, the secret sleepover, and your first anniversary."
      />

      <SubCard title="Timeline headings">
        <TextInput label="Eyebrow" value={timeline.eyebrow} onChange={(value) => update((draft) => { draft.timeline.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={timeline.title} onChange={(value) => update((draft) => { draft.timeline.title = value; })} maxLength={120} />
        <TextArea label="Subtitle" value={timeline.subtitle} onChange={(value) => update((draft) => { draft.timeline.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextInput label="Closing note under the timeline" value={timeline.closingNote} onChange={(value) => update((draft) => { draft.timeline.closingNote = value; })} maxLength={200} wide />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Milestones ({timeline.milestones.length})</h3>
          <p>They alternate left and right on the ribbon. Keep each one short and warm.</p>
        </div>

        <div className="admin-stack">
          {timeline.milestones.map((milestone, index) => (
            <RepeaterCard
              key={milestone.id}
              index={index}
              title="Milestone"
              subtitle={milestone.title || "Untitled moment"}
              isSample={milestone.placeholder}
              canRemove={timeline.milestones.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < timeline.milestones.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.timeline.milestones, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.timeline.milestones, index, 1))}
              onRemove={() => update((draft) => { draft.timeline.milestones.splice(index, 1); })}
            >
              <TextInput label="Date or chapter" value={milestone.date} onChange={(value) => update((draft) => { draft.timeline.milestones[index].date = value; })} maxLength={80} />
              <Field label="Seal icon">
                <select
                  className="admin-input admin-select"
                  value={milestone.icon}
                  onChange={(event) => {
                    const next = event.target.value;
                    if (!isMilestoneIcon(next)) return;
                    update((draft) => { draft.timeline.milestones[index].icon = next; });
                  }}
                >
                  {milestoneIcons().map((icon) => (
                    <option key={icon} value={icon}>
                      {ICON_LABELS[icon]}
                    </option>
                  ))}
                </select>
              </Field>
              <TextInput label="Title" value={milestone.title} onChange={(value) => update((draft) => { draft.timeline.milestones[index].title = value; })} maxLength={140} wide />
              <TextArea label="What happened" value={milestone.text} onChange={(value) => update((draft) => { draft.timeline.milestones[index].text = value; })} rows={3} maxLength={900} wide />
            </RepeaterCard>
          ))}
          <AddButton
            label="Add a milestone"
            disabled={timeline.milestones.length >= 10}
            onClick={() =>
              update((draft) => {
                draft.timeline.milestones.push({
                  id: makeId("moment"),
                  icon: "spark",
                  date: "A date to remember",
                  title: "A moment to remember",
                  text: "Write what happened and why it mattered to you.",
                  placeholder: true,
                });
              })
            }
          />
        </div>
      </section>
    </div>
  );
}
