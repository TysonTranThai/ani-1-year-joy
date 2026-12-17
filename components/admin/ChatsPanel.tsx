"use client";

import type { ChatShot } from "@/lib/types";
import type { EditorPanelProps } from "./types";
import { makeId } from "./types";
import { AddButton, ImageUploadField, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";

export function ChatsPanel({ content, update }: EditorPanelProps) {
  const { chats } = content;

  function addShot() {
    const shot: ChatShot = {
      id: makeId("chat"),
      src: "/images/joy-chat-placeholder.svg",
      alt: "Placeholder for a real screenshot of our first Instagram conversation",
      caption: "First conversation · new screenshot",
      date: "December 13",
      note: "A real screenshot from our first Instagram conversation, shown exactly as it was.",
      placeholder: true,
    };
    update((draft) => {
      draft.chats.shots.push(shot);
    });
  }

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="Page four"
        title="Our first Instagram conversations"
        description="A special page for the real screenshots of your earliest messages. Upload them as they are — do not retype or rewrite them. Every screenshot opens in a lightbox."
      />

      <p className="admin-note admin-note--boxed">
        <strong>Keep it real.</strong> Upload the actual screenshots and write your own caption, date and note. The
        “Screenshot slot” tag disappears from the journal automatically when a real image is in place.
      </p>

      <SubCard title="First-chats headings">
        <TextInput label="Eyebrow" value={chats.eyebrow} onChange={(value) => update((draft) => { draft.chats.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={chats.title} onChange={(value) => update((draft) => { draft.chats.title = value; })} maxLength={120} />
        <TextArea label="Subtitle" value={chats.subtitle} onChange={(value) => update((draft) => { draft.chats.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextArea label="Note next to the sea lion" value={chats.note} onChange={(value) => update((draft) => { draft.chats.note = value; })} rows={2} maxLength={500} wide hint="A promise that no messages are recreated or edited." />
        <TextArea label="Message while screenshots are still missing" value={chats.emptyNote} onChange={(value) => update((draft) => { draft.chats.emptyNote = value; })} rows={2} maxLength={500} wide hint="Shown automatically until every screenshot slot has a real image." />
        <TextInput label="Placeholder tag on empty screenshot slots" value={chats.placeholderTag} onChange={(value) => update((draft) => { draft.chats.placeholderTag = value; })} maxLength={40} />
        <TextInput label="Lightbox hint" value={chats.lightboxHint} onChange={(value) => update((draft) => { draft.chats.lightboxHint = value; })} maxLength={160} wide />
        <div className="admin-two-col">
          <TextInput label="Close button label" value={chats.closeLabel} onChange={(value) => update((draft) => { draft.chats.closeLabel = value; })} maxLength={40} />
          <TextInput label="Previous button label" value={chats.previousLabel} onChange={(value) => update((draft) => { draft.chats.previousLabel = value; })} maxLength={40} />
          <TextInput label="Next button label" value={chats.nextLabel} onChange={(value) => update((draft) => { draft.chats.nextLabel = value; })} maxLength={40} />
        </div>
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Conversation screenshots ({chats.shots.length})</h3>
          <p>
            Upload the real Instagram screenshots. Images are stored as WebP up to 1600px on the long edge. A slot stops
            showing “Screenshot slot” when the image is no longer the placeholder and the caption, date and note are yours.
          </p>
        </div>

        <div className="admin-stack">
          {chats.shots.map((shot, index) => (
            <RepeaterCard
              key={shot.id}
              index={index}
              title="Screenshot"
              subtitle={shot.caption || "Untitled screenshot"}
              isSample={shot.placeholder}
              canRemove={chats.shots.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < chats.shots.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.chats.shots, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.chats.shots, index, 1))}
              onRemove={() => update((draft) => { draft.chats.shots.splice(index, 1); })}
            >
              <ImageUploadField
                label="Real conversation screenshot"
                value={shot.src}
                onChange={(value) => update((draft) => { draft.chats.shots[index].src = value; })}
                maxDimension={1600}
                hint="Upload a JPG, PNG, WebP, GIF or AVIF screenshot. The whole screenshot stays visible in the lightbox."
              />
              <TextInput label="Caption" value={shot.caption} onChange={(value) => update((draft) => { draft.chats.shots[index].caption = value; })} maxLength={140} />
              <TextInput label="Date" value={shot.date} onChange={(value) => update((draft) => { draft.chats.shots[index].date = value; })} maxLength={80} />
              <TextInput label="Alt text (for screen readers)" value={shot.alt} onChange={(value) => update((draft) => { draft.chats.shots[index].alt = value; })} maxLength={300} wide hint="Describe what the screenshot shows in one short sentence." />
              <TextArea label="Short note about this screenshot" value={shot.note} onChange={(value) => update((draft) => { draft.chats.shots[index].note = value; })} rows={3} maxLength={900} wide />
            </RepeaterCard>
          ))}
          <AddButton label="Add a screenshot" onClick={addShot} disabled={chats.shots.length >= 6} />
        </div>
      </section>
    </div>
  );
}
