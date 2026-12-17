"use client";

import type { SongItem } from "@/lib/types";
import type { EditorPanelProps } from "./types";
import { makeId } from "./types";
import { AddButton, ImageUploadField, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";

export function SongsPanel({ content, update }: EditorPanelProps) {
  const { music } = content;

  function addSong() {
    const song: SongItem = {
      id: makeId("song"),
      title: "[New song title]",
      artist: "[Artist name]",
      note: "[Tell them why this song makes you think of them.]",
      artwork: "",
      placeholder: true,
    };
    update((draft) => {
      draft.music.songs.push(song);
    });
  }

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="After hours"
        title="Songs that feel like Joy"
        description="A pink and burgundy night-time turntable with slow romantic songs and your own notes. Each song plays from its best part in the background after Joy's first tap."
      />

      <p className="admin-note admin-note--boxed">
        <strong>Music:</strong> the playlist shows song titles, artists, notes, and optional record artwork. Cinnamon Girl,
        Romantic Story, and the other romantic songs play in order from their best parts through the built-in player. No
        audio files are stored here.
      </p>

      <SubCard title="Music section headings">
        <TextInput label="Eyebrow" value={music.eyebrow} onChange={(value) => update((draft) => { draft.music.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={music.title} onChange={(value) => update((draft) => { draft.music.title = value; })} maxLength={120} />
        <TextArea label="Subtitle" value={music.subtitle} onChange={(value) => update((draft) => { draft.music.subtitle = value; })} rows={2} maxLength={500} wide />
        <TextArea label="Listening note under the title" value={music.listenNote} onChange={(value) => update((draft) => { draft.music.listenNote = value; })} rows={2} maxLength={400} wide hint="Always shown under the title. Describes how the background song plays while Joy browses." />
        <TextArea label="Placeholder notice" value={music.placeholderNotice} onChange={(value) => update((draft) => { draft.music.placeholderNotice = value; })} rows={2} maxLength={400} wide hint="Shown while a playlist song still has placeholder text." />
        <TextInput label="“Now playing” label" value={music.nowPlayingLabel} onChange={(value) => update((draft) => { draft.music.nowPlayingLabel = value; })} maxLength={60} />
        <TextInput label="Paused label" value={music.pausedLabel} onChange={(value) => update((draft) => { draft.music.pausedLabel = value; })} maxLength={60} />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Songs ({music.songs.length})</h3>
          <p>Artwork is optional and replaces the record label in the middle of the spinning record.</p>
        </div>

        <div className="admin-stack">
          {music.songs.map((song, index) => (
            <RepeaterCard
              key={song.id}
              index={index}
              title="Song"
              subtitle={song.title || "Untitled song"}
              isSample={song.placeholder}
              canRemove={music.songs.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < music.songs.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.music.songs, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.music.songs, index, 1))}
              onRemove={() => update((draft) => { draft.music.songs.splice(index, 1); })}
            >
              <TextInput label="Song title" value={song.title} onChange={(value) => update((draft) => { draft.music.songs[index].title = value; })} maxLength={140} />
              <TextInput label="Artist" value={song.artist} onChange={(value) => update((draft) => { draft.music.songs[index].artist = value; })} maxLength={140} />
              <TextArea label="Why this song reminds you of them" value={song.note} onChange={(value) => update((draft) => { draft.music.songs[index].note = value; })} rows={3} maxLength={400} wide />
              <ImageUploadField
                label="Record label artwork (optional)"
                value={song.artwork}
                onChange={(value) => update((draft) => { draft.music.songs[index].artwork = value; })}
                maxDimension={900}
                allowClear
                variant="artwork"
                hint="A square image works best. It appears in the middle of the spinning record."
              />
            </RepeaterCard>
          ))}
          <AddButton label="Add a song" onClick={addSong} disabled={music.songs.length >= 12} />
        </div>
      </section>
    </div>
  );
}
