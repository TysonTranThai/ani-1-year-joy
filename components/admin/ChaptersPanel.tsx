"use client";

import type { FirstItem, StoryPhoto } from "@/lib/types";
import type { EditorPanelProps } from "./types";
import { makeId } from "./types";
import { AddButton, ImageUploadField, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";

function newStoryPhoto(prefix: string, caption: string, alt: string): StoryPhoto {
  return {
    id: makeId(prefix),
    src: "/images/joy-photo-placeholder.svg",
    alt,
    caption,
    placeholder: true,
  };
}

export function ChaptersPanel({ content, update }: EditorPanelProps) {
  const { beginning, fiveDays, firsts, night } = content;

  function addBeginningPhoto() {
    update((draft) => {
      draft.beginning.photos.push(
        newStoryPhoto("begin-photo", "Our next photo", "Placeholder for a real photo of Joy and me"),
      );
    });
  }

  function addFirstItem() {
    const item: FirstItem = {
      id: makeId("memory"),
      label: "A new memory",
      date: "A short note",
      title: "A memory to remember",
      text: "Write what happened here.",
      placeholder: true,
      photo: newStoryPhoto("memory-photo", "Our photo", "Placeholder for a real photo of this memory"),
    };
    update((draft) => {
      draft.firsts.items.push(item);
    });
  }

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="The chapters in between"
        title="Our beginning, five days, memories & our night"
        description="These pages hold the heart of your story: December 13 at the Christmas fair, the five days before the confession, a few sweet memories of the two of you, and the secret sleepover."
      />

      {/* ---------- Our beginning ---------- */}
      <SubCard title="Our beginning · December 13" description="The Christmas fair, Apollo, and the first hello.">
        <TextInput label="Eyebrow" value={beginning.eyebrow} onChange={(value) => update((draft) => { draft.beginning.eyebrow = value; })} maxLength={120} />
        <TextInput label="Date badge" value={beginning.dateLabel} onChange={(value) => update((draft) => { draft.beginning.dateLabel = value; })} maxLength={80} />
        <TextInput label="Title" value={beginning.title} onChange={(value) => update((draft) => { draft.beginning.title = value; })} maxLength={140} wide />
        <TextArea label="Subtitle" value={beginning.subtitle} onChange={(value) => update((draft) => { draft.beginning.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextInput label="Handwritten photo note" value={beginning.photoNote} onChange={(value) => update((draft) => { draft.beginning.photoNote = value; })} maxLength={200} />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Beginning story paragraphs ({beginning.paragraphs.length})</h3>
          <p>These sit on the taped note beside the photos of Joy from that time.</p>
        </div>
        <div className="admin-stack">
          {beginning.paragraphs.map((paragraph, index) => (
            <RepeaterCard
              key={index}
              index={index}
              title="Paragraph"
              subtitle={`${paragraph.length} characters`}
              canRemove={beginning.paragraphs.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < beginning.paragraphs.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.beginning.paragraphs, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.beginning.paragraphs, index, 1))}
              onRemove={() => update((draft) => { draft.beginning.paragraphs.splice(index, 1); })}
            >
              <TextArea
                label={`Paragraph ${index + 1}`}
                value={paragraph}
                onChange={(value) => update((draft) => { draft.beginning.paragraphs[index] = value; })}
                rows={3}
                maxLength={900}
                wide
              />
            </RepeaterCard>
          ))}
          <AddButton
            label="Add a paragraph"
            disabled={beginning.paragraphs.length >= 5}
            onClick={() => update((draft) => { draft.beginning.paragraphs.push("Write the next part of the story here."); })}
          />
        </div>
      </section>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Beginning photos ({beginning.photos.length})</h3>
          <p>The first photo is the tall feature. The next photos sit around it like small Polaroids.</p>
        </div>
        <div className="admin-stack">
          {beginning.photos.map((photo, index) => (
            <RepeaterCard
              key={photo.id}
              index={index}
              title="Photo"
              subtitle={photo.caption || "Untitled photo"}
              isSample={photo.placeholder}
              canRemove={beginning.photos.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < beginning.photos.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.beginning.photos, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.beginning.photos, index, 1))}
              onRemove={() => update((draft) => { draft.beginning.photos.splice(index, 1); })}
            >
              <ImageUploadField
                label="Photo"
                value={photo.src}
                onChange={(value) => update((draft) => { draft.beginning.photos[index].src = value; })}
                maxDimension={1600}
                hint="Upload a real JPG, PNG, WebP, GIF or AVIF photo."
              />
              <TextInput label="Caption" value={photo.caption} onChange={(value) => update((draft) => { draft.beginning.photos[index].caption = value; })} maxLength={160} />
              <TextInput label="Alt text (for screen readers)" value={photo.alt} onChange={(value) => update((draft) => { draft.beginning.photos[index].alt = value; })} maxLength={260} wide hint="Describe who and what is in the photo in one short sentence." />
            </RepeaterCard>
          ))}
          <AddButton label="Add a photo" onClick={addBeginningPhoto} disabled={beginning.photos.length >= 4} />
        </div>
      </section>

      {/* ---------- Five days ---------- */}
      <SubCard title="Five days · December 13 to December 18" description="The two dates and the little bridge between them.">
        <TextInput label="Eyebrow" value={fiveDays.eyebrow} onChange={(value) => update((draft) => { draft.fiveDays.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={fiveDays.title} onChange={(value) => update((draft) => { draft.fiveDays.title = value; })} maxLength={140} />
        <TextArea label="Subtitle" value={fiveDays.subtitle} onChange={(value) => update((draft) => { draft.fiveDays.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextInput label="Start date (left card)" value={fiveDays.startDate} onChange={(value) => update((draft) => { draft.fiveDays.startDate = value; })} maxLength={80} />
        <TextInput label="Start title" value={fiveDays.startTitle} onChange={(value) => update((draft) => { draft.fiveDays.startTitle = value; })} maxLength={140} />
        <TextArea label="What happened on the start date" value={fiveDays.startText} onChange={(value) => update((draft) => { draft.fiveDays.startText = value; })} rows={3} maxLength={900} wide />
        <TextInput label="End date (right card)" value={fiveDays.endDate} onChange={(value) => update((draft) => { draft.fiveDays.endDate = value; })} maxLength={80} />
        <TextInput label="End title" value={fiveDays.endTitle} onChange={(value) => update((draft) => { draft.fiveDays.endTitle = value; })} maxLength={140} />
        <TextArea label="What happened on the end date" value={fiveDays.endText} onChange={(value) => update((draft) => { draft.fiveDays.endText = value; })} rows={3} maxLength={900} wide />
        <TextInput label="Bridge title" value={fiveDays.bridgeTitle} onChange={(value) => update((draft) => { draft.fiveDays.bridgeTitle = value; })} maxLength={140} />
        <TextInput label="Handwritten note" value={fiveDays.note} onChange={(value) => update((draft) => { draft.fiveDays.note = value; })} maxLength={360} />
        <TextArea label="Bridge text" value={fiveDays.bridgeText} onChange={(value) => update((draft) => { draft.fiveDays.bridgeText = value; })} rows={2} maxLength={900} wide />
      </SubCard>

      {/* ---------- Memories ---------- */}
      <SubCard title="Our memories · heading" description="A few sweet memories of the two of you.">
        <TextInput label="Eyebrow" value={firsts.eyebrow} onChange={(value) => update((draft) => { draft.firsts.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={firsts.title} onChange={(value) => update((draft) => { draft.firsts.title = value; })} maxLength={140} />
        <TextArea label="Subtitle" value={firsts.subtitle} onChange={(value) => update((draft) => { draft.firsts.subtitle = value; })} rows={2} maxLength={500} wide />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Memories ({firsts.items.length})</h3>
          <p>Each card has one photo and one short memory. Keep the words simple and true.</p>
        </div>
        <div className="admin-stack">
          {firsts.items.map((item, index) => (
            <RepeaterCard
              key={item.id}
              index={index}
              title={item.label || "Memory"}
              subtitle={item.title || "Untitled memory"}
              isSample={item.placeholder}
              canRemove={firsts.items.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < firsts.items.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.firsts.items, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.firsts.items, index, 1))}
              onRemove={() => update((draft) => { draft.firsts.items.splice(index, 1); })}
            >
              <TextInput label="Label (for example: Café days)" value={item.label} onChange={(value) => update((draft) => { draft.firsts.items[index].label = value; })} maxLength={60} />
              <TextInput label="Date or short note" value={item.date} onChange={(value) => update((draft) => { draft.firsts.items[index].date = value; })} maxLength={80} />
              <TextInput label="Title" value={item.title} onChange={(value) => update((draft) => { draft.firsts.items[index].title = value; })} maxLength={140} wide />
              <TextArea label="What happened" value={item.text} onChange={(value) => update((draft) => { draft.firsts.items[index].text = value; })} rows={3} maxLength={900} wide />
              <ImageUploadField
                label="Photo"
                value={item.photo.src}
                onChange={(value) => update((draft) => { draft.firsts.items[index].photo.src = value; })}
                maxDimension={1600}
                hint="Upload a real photo for this memory."
              />
              <TextInput label="Photo caption" value={item.photo.caption} onChange={(value) => update((draft) => { draft.firsts.items[index].photo.caption = value; })} maxLength={160} />
              <TextInput label="Alt text (for screen readers)" value={item.photo.alt} onChange={(value) => update((draft) => { draft.firsts.items[index].photo.alt = value; })} maxLength={260} wide hint="Describe what is in the photo in one short sentence." />
            </RepeaterCard>
          ))}
          <AddButton label="Add a memory" onClick={addFirstItem} disabled={firsts.items.length >= 4} />
        </div>
      </section>

      {/* ---------- Our favorite night ---------- */}
      <SubCard title="Our favorite night · the secret sleepover" description="A warm, cozy page for the night Joy secretly came over.">
        <TextInput label="Eyebrow" value={night.eyebrow} onChange={(value) => update((draft) => { draft.night.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={night.title} onChange={(value) => update((draft) => { draft.night.title = value; })} maxLength={140} />
        <TextArea label="Subtitle" value={night.subtitle} onChange={(value) => update((draft) => { draft.night.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextInput label="Window label" value={night.whenLabel} onChange={(value) => update((draft) => { draft.night.whenLabel = value; })} maxLength={80} />
        <TextInput label="Window note (where your parents were)" value={night.whenText} onChange={(value) => update((draft) => { draft.night.whenText = value; })} maxLength={500} />
        <TextInput label="Ticket label" value={night.ticketLabel} onChange={(value) => update((draft) => { draft.night.ticketLabel = value; })} maxLength={60} />
        <TextInput label="Ticket title" value={night.ticketTitle} onChange={(value) => update((draft) => { draft.night.ticketTitle = value; })} maxLength={140} />
        <TextInput label="Ticket small line" value={night.ticketNote} onChange={(value) => update((draft) => { draft.night.ticketNote = value; })} maxLength={240} />
        <TextInput label="Closing handwritten line" value={night.closingNote} onChange={(value) => update((draft) => { draft.night.closingNote = value; })} maxLength={400} wide />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Sleepover story paragraphs ({night.paragraphs.length})</h3>
          <p>Keep only what really happened. Do not add details that are not true.</p>
        </div>
        <div className="admin-stack">
          {night.paragraphs.map((paragraph, index) => (
            <RepeaterCard
              key={index}
              index={index}
              title="Paragraph"
              subtitle={`${paragraph.length} characters`}
              canRemove={night.paragraphs.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < night.paragraphs.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.night.paragraphs, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.night.paragraphs, index, 1))}
              onRemove={() => update((draft) => { draft.night.paragraphs.splice(index, 1); })}
            >
              <TextArea
                label={`Paragraph ${index + 1}`}
                value={paragraph}
                onChange={(value) => update((draft) => { draft.night.paragraphs[index] = value; })}
                rows={3}
                maxLength={900}
                wide
              />
            </RepeaterCard>
          ))}
          <AddButton
            label="Add a paragraph"
            disabled={night.paragraphs.length >= 4}
            onClick={() => update((draft) => { draft.night.paragraphs.push("Write the next line here."); })}
          />
        </div>
      </section>
    </div>
  );
}
