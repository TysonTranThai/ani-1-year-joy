"use client";

import type { PhotoItem } from "@/lib/types";
import type { EditorPanelProps } from "./types";
import { makeId } from "./types";
import { AddButton, ImageUploadField, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";

export function AlbumPanel({ content, update }: EditorPanelProps) {
  const { album } = content;

  function addPhoto() {
    const photo: PhotoItem = {
      id: makeId("photo"),
      src: "/images/joy-photo-placeholder.svg",
      alt: "Placeholder for a real photo of us",
      caption: "Our next little memory",
      date: "A day to remember",
      note: "Tell the story behind this photo — where you were, what happened, and why you want to keep it.",
      placeholder: true,
    };
    update((draft) => {
      draft.album.photos.push(photo);
    });
  }

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="Our scrapbook"
        title="Joy's photo scrapbook"
        description="Upload your real photos of the two of you. Each one sits in a pink Polaroid and opens in a clean lightbox with just the photo. The sea lion stays next to the album."
      />

      <SubCard title="Album headings">
        <TextInput label="Eyebrow" value={album.eyebrow} onChange={(value) => update((draft) => { draft.album.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={album.title} onChange={(value) => update((draft) => { draft.album.title = value; })} maxLength={120} />
        <TextArea label="Subtitle" value={album.subtitle} onChange={(value) => update((draft) => { draft.album.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextInput label="Cover caption" value={album.coverCaption} onChange={(value) => update((draft) => { draft.album.coverCaption = value; })} maxLength={80} />
        <TextInput label="Close photo button label" value={album.closeLabel} onChange={(value) => update((draft) => { draft.album.closeLabel = value; })} maxLength={40} />
        <TextArea label="Scrapbook note (next to the album cover)" value={album.coverNote} onChange={(value) => update((draft) => { draft.album.coverNote = value; })} rows={2} maxLength={300} wide />
        <TextInput label="Lightbox hint" value={album.lightboxHint} onChange={(value) => update((draft) => { draft.album.lightboxHint = value; })} maxLength={160} />
        <TextInput label="Placeholder tag on sample photos" value={album.placeholderTag} onChange={(value) => update((draft) => { draft.album.placeholderTag = value; })} maxLength={40} />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Photos ({album.photos.length})</h3>
          <p>
            The first and last photos are wide feature images, so the grid stays balanced. You can keep up to 20
            photos. Images are resized in your browser and stored as WebP files (up to 8 MB before resizing). A slot
            stops showing “Add our photo” when you replace the placeholder image with a real one.
          </p>
        </div>

        <div className="admin-stack">
          {album.photos.map((photo, index) => (
            <RepeaterCard
              key={photo.id}
              index={index}
              title="Photo"
              subtitle={photo.caption || "Untitled photo"}
              isSample={photo.placeholder}
              canRemove={album.photos.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < album.photos.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.album.photos, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.album.photos, index, 1))}
              onRemove={() => update((draft) => { draft.album.photos.splice(index, 1); })}
            >
              <ImageUploadField
                label="Photo"
                value={photo.src}
                onChange={(value) => update((draft) => { draft.album.photos[index].src = value; })}
                maxDimension={1600}
                hint="Upload a JPG, PNG, WebP, GIF or AVIF. The photo is resized to 1600px on the long edge."
              />
              <TextInput label="Alt text (for screen readers)" value={photo.alt} onChange={(value) => update((draft) => { draft.album.photos[index].alt = value; })} maxLength={240} wide hint="Describe what is in the photo in one short sentence." />
            </RepeaterCard>
          ))}
          <AddButton label="Add a photo" onClick={addPhoto} disabled={album.photos.length >= 20} />
        </div>
      </section>
    </div>
  );
}
