import type { FooterContent, SiteContent } from "@/lib/types";
import { WaxSeal } from "./Decor";
import { HeartIcon } from "./icons";

export default function SiteFooter({
  footer,
  site,
}: {
  footer: FooterContent;
  site: SiteContent;
}) {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <div className="footer-brand">
          <WaxSeal size={46}>
            <HeartIcon />
          </WaxSeal>
          <div>
            <span className="footer-title">{site.title}</span>
            <span className="footer-date">18 · 12 · 2026 · For {site.partnerName}</span>
          </div>
        </div>

        <p className="footer-note">{footer.note}</p>
      </div>
    </footer>
  );
}
