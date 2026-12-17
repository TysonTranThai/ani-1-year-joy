import { assetPath } from "@/lib/asset-path";
import type { LetterContent, SiteContent } from "@/lib/types";
import { SectionHeading, WaxSeal } from "./Decor";

interface LetterSectionProps {
  letter: LetterContent;
  site: SiteContent;
}

export default function LetterSection({ letter, site }: LetterSectionProps) {
  return (
    <section id="letter" className="letter-section" aria-labelledby="letter-title">
      <div className="gingham-band gingham-band--wine letter-band-top" aria-hidden="true" />

      <div className="container letter-container">
        <SectionHeading id="letter-title" eyebrow={letter.eyebrow} title={letter.title} light>
          {letter.placeholder ? (
            <span className="sample-chip sample-chip--light">Sample letter</span>
          ) : null}
        </SectionHeading>

        <div className="letter-stage">
          <div className="letter-stamp" aria-hidden="true">
            <div className="letter-stamp-inner">
              <img src={assetPath("/images/bouquet.webp")} alt="" draggable={false} />
              <div className="letter-stamp-copy">
                <span>FROM TYSON</span>
                <strong>18 · 12 · 2026</strong>
                <small>FIRST CLASS</small>
              </div>
            </div>
            <span className="letter-postmark">
              <span>OUR FIRST</span>
              <strong>ANNIVERSARY</strong>
              <span>DEC · 2026</span>
            </span>
          </div>

          <div className="letter-envelope-deco" aria-hidden="true">
            <div className="letter-envelope-flap" />
            <div className="letter-envelope-note">
              <span>to Joy</span>
              <strong>{site.partnerName}</strong>
            </div>
            <WaxSeal size={62} />
          </div>

          <article className="letter-paper" aria-label="Anniversary letter">
            <span className="washi-tape washi-tape--tan letter-tape letter-tape--one" aria-hidden="true" />
            <span className="washi-tape washi-tape--rose letter-tape letter-tape--two" aria-hidden="true" />

            <p className="letter-date">{letter.dateLine}</p>
            <p className="letter-salutation">{letter.salutation}</p>

            <div className="letter-body">
              {letter.paragraphs.map((paragraph, index) => (
                <p className="letter-para" key={index}>
                  {paragraph}
                </p>
              ))}
            </div>

            {letter.closing || letter.signature ? (
              <div className="letter-signoff">
                {letter.closing ? <p className="letter-closing">{letter.closing}</p> : null}
                {letter.signature ? <p className="letter-signature">{letter.signature}</p> : null}
              </div>
            ) : null}

            {letter.ps ? <p className="letter-ps">{letter.ps}</p> : null}

            <span className="letter-fold" aria-hidden="true" />
            <WaxSeal className="letter-seal" size={92} />

            <svg className="letter-corner-rose" viewBox="0 0 120 120" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M8 112C28 92 44 76 60 54" />
                <path d="M30 92C46 90 58 82 66 68C52 68 38 76 30 92Z" />
                <path d="M46 76C34 64 30 50 32 36C46 46 54 60 46 76Z" />
              </g>
              <g fill="currentColor">
                <circle cx="72" cy="40" r="21" />
                <path d="M58 42C62 32 78 30 86 38C84 50 70 58 58 50C64 46 74 46 78 40C74 36 66 36 58 42Z" fill="#f8ead6" opacity="0.5" />
              </g>
            </svg>
          </article>
        </div>
      </div>

      <div className="gingham-band gingham-band--wine letter-band-bottom" aria-hidden="true" />
    </section>
  );
}
