"use client";

import type { ReasonItem } from "@/lib/types";
import type { EditorPanelProps } from "./types";
import { makeId } from "./types";
import { AddButton, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";

export function ReasonsPanel({ content, update }: EditorPanelProps) {
  const { reasons } = content;

  function addReason() {
    const item: ReasonItem = {
      id: makeId("reason"),
      title: "One more reason I love you",
      note: "Write a little note about this reason — a memory, a habit, or something only you have noticed.",
      placeholder: true,
    };
    update((draft) => {
      draft.reasons.items.push(item);
    });
  }

  return (
    <div className="admin-panel">
      <AdminNotice />
      <PanelIntro
        eyebrow="Little envelopes"
        title="Things I love about Joy"
        description="Each envelope unfolds into one thing you love about Joy. Eight are ready now, and you can add up to twelve."
      />

      <SubCard title="Reasons headings">
        <TextInput label="Eyebrow" value={reasons.eyebrow} onChange={(value) => update((draft) => { draft.reasons.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={reasons.title} onChange={(value) => update((draft) => { draft.reasons.title = value; })} maxLength={120} />
        <TextArea label="Subtitle" value={reasons.subtitle} onChange={(value) => update((draft) => { draft.reasons.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextInput label="Hint above the envelopes" value={reasons.hint} onChange={(value) => update((draft) => { draft.reasons.hint = value; })} maxLength={160} wide />
        <TextInput label="Close button label" value={reasons.closeLabel} onChange={(value) => update((draft) => { draft.reasons.closeLabel = value; })} maxLength={40} />
        <TextInput label="Next button label" value={reasons.nextLabel} onChange={(value) => update((draft) => { draft.reasons.nextLabel = value; })} maxLength={40} />
        <TextInput label="Previous button label" value={reasons.previousLabel} onChange={(value) => update((draft) => { draft.reasons.previousLabel = value; })} maxLength={40} />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Envelopes ({reasons.items.length})</h3>
          <p>Envelope colours cycle automatically through pink, gingham, blush, cream, rose and berry tones.</p>
        </div>

        <div className="admin-stack">
          {reasons.items.map((item, index) => (
            <RepeaterCard
              key={item.id}
              index={index}
              title="Envelope"
              subtitle={item.title || "Untitled reason"}
              isSample={item.placeholder}
              canRemove={reasons.items.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < reasons.items.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.reasons.items, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.reasons.items, index, 1))}
              onRemove={() => update((draft) => { draft.reasons.items.splice(index, 1); })}
            >
              <TextInput label="Short title inside the note" value={item.title} onChange={(value) => update((draft) => { draft.reasons.items[index].title = value; })} maxLength={140} wide />
              <TextArea label="The note" value={item.note} onChange={(value) => update((draft) => { draft.reasons.items[index].note = value; })} rows={4} maxLength={1200} wide />
            </RepeaterCard>
          ))}
          <AddButton label="Add an envelope" onClick={addReason} disabled={reasons.items.length >= 12} />
        </div>
      </section>
    </div>
  );
}

function AdminNotice() {
  return (
    <p className="admin-note admin-note--boxed">
      <strong>Make it sound like you.</strong> The envelopes already hold eight notes written from Joy&apos;s real personality.
      Rewrite any of them in your own words — and if you add a new envelope, avoid square brackets so it never shows a
      “Sample” tag.
    </p>
  );
}
