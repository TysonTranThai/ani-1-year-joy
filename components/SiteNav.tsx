"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/lib/types";
import { HeartIcon } from "./icons";

const LINKS = [
  { id: "story", label: "Story" },
  { id: "five-days", label: "5 Days" },
  { id: "firsts", label: "Memories" },
  { id: "chats", label: "Chats" },
  { id: "album", label: "Photos" },
  { id: "night", label: "Sleepover" },
  { id: "songs", label: "Songs" },
  { id: "reasons", label: "Reasons" },
  { id: "letter", label: "Letter" },
  { id: "finale", label: "Finale" },
] as const;

export default function SiteNav({ site }: { site: SiteContent }) {
  const [active, setActive] = useState<string>("");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = LINKS.map((link) => document.getElementById(link.id)).filter(
      (section): section is HTMLElement => Boolean(section),
    );
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-32% 0px -52% 0px", threshold: [0.01, 0.18, 0.4] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !active) return;
    const link = nav.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!link) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const target =
      nav.scrollLeft + (linkRect.left - navRect.left) - (navRect.width - linkRect.width) / 2;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    nav.scrollTo({ left: Math.max(0, target), behavior: reduce ? "auto" : "smooth" });
  }, [active]);

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <a href="#top" className="nav-brand" aria-label={`${site.title} — back to top`}>
          <span className="nav-brand-seal" aria-hidden="true">
            <HeartIcon />
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-script">{site.title}</span>
            <span className="nav-brand-sub">18 · 12 · 2026</span>
          </span>
        </a>
        <nav ref={navRef} className="nav-links" aria-label="Page sections">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`nav-link ${active === link.id ? "is-active" : ""}`}
              aria-current={active === link.id ? "location" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
