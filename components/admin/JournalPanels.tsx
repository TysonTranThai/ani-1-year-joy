"use client";

import type { EditorPanelProps } from "./types";
import { AddButton, PanelIntro, RepeaterCard, SubCard, TextArea, TextInput, moveItem } from "./ui";
import { TrashIcon } from "../icons";

export function JournalPanel({ content, update }: EditorPanelProps) {
  const { site, hero, footer } = content;

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="Page one"
        title="Journal, cover & hero"
        description="These words greet Joy first: the sealed envelope, the cover page, the countdown, the celebration messages and the footer."
      />

      <SubCard
        title="The two of you"
        description="Names in square brackets are sample placeholders. Replace them with your real names."
      >
        <TextInput
          label="Partner's name"
          value={site.partnerName}
          onChange={(value) => update((draft) => { draft.site.partnerName = value; })}
          maxLength={60}
          placeholder="Joy"
        />
        <TextInput
          label="Your name"
          value={site.fromName}
          onChange={(value) => update((draft) => { draft.site.fromName = value; })}
          maxLength={60}
          placeholder="Your name or sign-off"
        />
        <TextInput
          label="Journal title"
          value={site.title}
          onChange={(value) => update((draft) => { draft.site.title = value; })}
          maxLength={100}
          wide
        />
        <TextArea
          label="Description for search & sharing"
          value={site.seoDescription}
          onChange={(value) => update((draft) => { draft.site.seoDescription = value; })}
          rows={2}
          maxLength={300}
          wide
          hint="Shown under the title when the link is shared. 300 characters or fewer."
        />
        <p className="admin-note admin-field--wide">
          The countdown is fixed to <strong>December 18, 2026</strong> in Vietnam time (Asia/Ho_Chi_Minh).
          Before the day it counts down. On the day and after it, the countdown is replaced by the celebration messages below.
        </p>
      </SubCard>

      <SubCard
        title="Opening envelope cover"
        description="The full-screen letter cover that appears before the journal opens."
      >
        <TextInput label="Small line above headline" value={site.cover.kicker} onChange={(value) => update((draft) => { draft.site.cover.kicker = value; })} maxLength={140} wide />
        <TextInput label="Eyebrow" value={site.cover.eyebrow} onChange={(value) => update((draft) => { draft.site.cover.eyebrow = value; })} maxLength={140} />
        <TextInput label="Footnote" value={site.cover.footnote} onChange={(value) => update((draft) => { draft.site.cover.footnote = value; })} maxLength={140} />
        <TextInput label="Headline" value={site.cover.headline} onChange={(value) => update((draft) => { draft.site.cover.headline = value; })} maxLength={120} wide />
        <TextInput label="Question below headline" value={site.cover.subheading} onChange={(value) => update((draft) => { draft.site.cover.subheading = value; })} maxLength={80} />
        <div className="admin-two-col">
          <TextInput label="Open button label" value={site.cover.yesLabel} onChange={(value) => update((draft) => { draft.site.cover.yesLabel = value; })} maxLength={32} />
          <TextInput label="Not-yet button label" value={site.cover.noLabel} onChange={(value) => update((draft) => { draft.site.cover.noLabel = value; })} maxLength={32} />
        </div>
        <div className="admin-field admin-field--wide">
          <span className="admin-field-label">Playful replies when they press the not-yet button</span>
          <div className="admin-reply-list">
            {site.cover.noReplies.map((reply, index) => (
              <div className="admin-inline-row" key={index}>
                <input
                  className="admin-input"
                  type="text"
                  value={reply}
                  maxLength={90}
                  aria-label={`Reply ${index + 1}`}
                  onChange={(event) =>
                    update((draft) => {
                      draft.site.cover.noReplies[index] = event.target.value;
                    })
                  }
                />
                <button
                  type="button"
                  className="admin-icon-btn admin-icon-btn--danger"
                  onClick={() => update((draft) => { draft.site.cover.noReplies.splice(index, 1); })}
                  disabled={site.cover.noReplies.length <= 1}
                  aria-label={`Remove reply ${index + 1}`}
                  title={site.cover.noReplies.length <= 1 ? "Keep at least one reply" : "Remove reply"}
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
            <AddButton
              label="Add a reply"
              disabled={site.cover.noReplies.length >= 6}
              onClick={() => update((draft) => { draft.site.cover.noReplies.push("One more little reason to open it..."); })}
            />
          </div>
        </div>
      </SubCard>

      <SubCard title="Hero page" description="The first page behind the envelope, with the big title and live countdown.">
        <TextInput label="Eyebrow" value={hero.eyebrow} onChange={(value) => update((draft) => { draft.hero.eyebrow = value; })} maxLength={120} />
        <TextInput label="Date ribbon" value={hero.dateRibbon} onChange={(value) => update((draft) => { draft.hero.dateRibbon = value; })} maxLength={40} />
        <TextInput label="Script line (above title)" value={hero.scriptLine} onChange={(value) => update((draft) => { draft.hero.scriptLine = value; })} maxLength={60} />
        <TextInput label="Big title" value={hero.titleLine} onChange={(value) => update((draft) => { draft.hero.titleLine = value; })} maxLength={60} />
        <TextArea label="Intro paragraph" value={hero.intro} onChange={(value) => update((draft) => { draft.hero.intro = value; })} rows={3} maxLength={500} wide />
        <TextInput label="Handwritten note" value={hero.note} onChange={(value) => update((draft) => { draft.hero.note = value; })} maxLength={200} wide />
        <TextInput label="Countdown heading (before the day)" value={hero.countdownTitle} onChange={(value) => update((draft) => { draft.hero.countdownTitle = value; })} maxLength={120} />
        <TextInput label="Countdown subtitle" value={hero.countdownSubtitle} onChange={(value) => update((draft) => { draft.hero.countdownSubtitle = value; })} maxLength={160} />
        <TextInput label="Celebration heading (on December 18)" value={hero.duringTitle} onChange={(value) => update((draft) => { draft.hero.duringTitle = value; })} maxLength={120} />
        <TextArea label="Celebration message (on December 18)" value={hero.duringMessage} onChange={(value) => update((draft) => { draft.hero.duringMessage = value; })} rows={2} maxLength={600} wide hint="Replaces the countdown numbers during the anniversary day." />
        <TextInput label="Celebration heading (after December 18)" value={hero.afterTitle} onChange={(value) => update((draft) => { draft.hero.afterTitle = value; })} maxLength={120} />
        <TextArea label="Celebration message (after December 18)" value={hero.afterMessage} onChange={(value) => update((draft) => { draft.hero.afterMessage = value; })} rows={2} maxLength={600} wide hint="Replaces the countdown numbers after the anniversary day." />
        <TextInput label="Primary button" value={hero.primaryCta} onChange={(value) => update((draft) => { draft.hero.primaryCta = value; })} maxLength={40} />
        <TextInput label="Secondary button" value={hero.secondaryCta} onChange={(value) => update((draft) => { draft.hero.secondaryCta = value; })} maxLength={40} />
        <TextInput label="Scroll hint" value={hero.scrollHint} onChange={(value) => update((draft) => { draft.hero.scrollHint = value; })} maxLength={40} wide />
      </SubCard>

      <SubCard title="Footer" description="The small closing line at the very bottom of the journal.">
        <TextInput label="Footer note" value={footer.note} onChange={(value) => update((draft) => { draft.footer.note = value; })} maxLength={200} wide />
      </SubCard>
    </div>
  );
}

export function LetterPanel({ content, update }: EditorPanelProps) {
  const { letter } = content;

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="Page two"
        title="The handwritten letter"
        description="Write to Joy like you would on real paper. Each paragraph appears separately on the letter sheet."
      />

      <SubCard title="Letter heading">
        <TextInput label="Eyebrow" value={letter.eyebrow} onChange={(value) => update((draft) => { draft.letter.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={letter.title} onChange={(value) => update((draft) => { draft.letter.title = value; })} maxLength={120} />
        <TextInput label="Date line" value={letter.dateLine} onChange={(value) => update((draft) => { draft.letter.dateLine = value; })} maxLength={80} />
        <TextInput label="Signature" value={letter.signature} onChange={(value) => update((draft) => { draft.letter.signature = value; })} maxLength={80} />
        <TextInput label="Salutation" value={letter.salutation} onChange={(value) => update((draft) => { draft.letter.salutation = value; })} maxLength={140} wide />
        <TextInput label="Closing line" value={letter.closing} onChange={(value) => update((draft) => { draft.letter.closing = value; })} maxLength={80} />
        <TextArea label="P.S." value={letter.ps} onChange={(value) => update((draft) => { draft.letter.ps = value; })} rows={2} maxLength={360} wide />
      </SubCard>

      <section className="admin-subcard">
        <div className="admin-subcard-head">
          <h3>Letter paragraphs</h3>
          <p>Each paragraph is handwritten style on the page. Aim for 2–5 short paragraphs.</p>
        </div>
        <div className="admin-stack">
          {letter.paragraphs.map((paragraph, index) => (
            <RepeaterCard
              key={index}
              index={index}
              title="Paragraph"
              subtitle={`${paragraph.length} characters`}
              canRemove={letter.paragraphs.length > 1}
              canMoveUp={index > 0}
              canMoveDown={index < letter.paragraphs.length - 1}
              onMoveUp={() => update((draft) => moveItem(draft.letter.paragraphs, index, -1))}
              onMoveDown={() => update((draft) => moveItem(draft.letter.paragraphs, index, 1))}
              onRemove={() => update((draft) => { draft.letter.paragraphs.splice(index, 1); })}
            >
              <TextArea
                label={`Paragraph ${index + 1}`}
                value={paragraph}
                onChange={(value) => update((draft) => { draft.letter.paragraphs[index] = value; })}
                rows={4}
                maxLength={1600}
                wide
              />
            </RepeaterCard>
          ))}
          <AddButton
            label="Add a paragraph"
            disabled={letter.paragraphs.length >= 12}
            onClick={() => update((draft) => { draft.letter.paragraphs.push("[Write your next paragraph here.]"); })}
          />
        </div>
      </section>
    </div>
  );
}

export function FinalePanel({ content, update }: EditorPanelProps) {
  const { finale } = content;

  return (
    <div className="admin-panel">
      <PanelIntro
        eyebrow="The last page"
        title="Final surprise"
        description="The big blooming pink heart, the little sea lion, your closing words and the date 18.12.2026. Take your time with this one."
      />

      <SubCard title="Closing words">
        <TextInput label="Eyebrow" value={finale.eyebrow} onChange={(value) => update((draft) => { draft.finale.eyebrow = value; })} maxLength={120} />
        <TextInput label="Title" value={finale.title} onChange={(value) => update((draft) => { draft.finale.title = value; })} maxLength={160} />
        <TextArea label="Final message" value={finale.message} onChange={(value) => update((draft) => { draft.finale.message = value; })} rows={5} maxLength={1200} wide />
        <TextInput label="Promise line" value={finale.promiseLine} onChange={(value) => update((draft) => { draft.finale.promiseLine = value; })} maxLength={240} wide />
        <TextArea label="Handwritten last line" value={finale.finalLine} onChange={(value) => update((draft) => { draft.finale.finalLine = value; })} rows={2} maxLength={300} wide />
        <TextInput label="Signature" value={finale.signature} onChange={(value) => update((draft) => { draft.finale.signature = value; })} maxLength={80} />
        <TextInput label="Replay button label" value={finale.replayLabel} onChange={(value) => update((draft) => { draft.finale.replayLabel = value; })} maxLength={60} />
      </SubCard>

      <SubCard title="Heart & seal">
        <TextInput label="Date shown inside the heart" value={finale.dateDisplay} onChange={(value) => update((draft) => { draft.finale.dateDisplay = value; })} maxLength={40} />
        <TextInput label="Small caption above the date" value={finale.dateCaption} onChange={(value) => update((draft) => { draft.finale.dateCaption = value; })} maxLength={60} />
        <TextInput label="Seal caption" value={finale.sealText} onChange={(value) => update((draft) => { draft.finale.sealText = value; })} maxLength={80} wide />
      </SubCard>
    </div>
  );
}
