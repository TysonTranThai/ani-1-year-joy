import type { CSSProperties, ReactNode } from "react";
import type { MilestoneIcon } from "@/lib/types";
import {
  CameraIcon,
  CoffeeIcon,
  FlowerIcon,
  HeartIcon,
  HomeIcon,
  RingIcon,
  SparkleIcon,
  StarIcon,
} from "./icons";

export function TornEdge({
  className = "",
  fill = "#fbf3e4",
  flip = false,
}: {
  className?: string;
  fill?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 1440 54"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: "scaleY(-1)" } : undefined}
    >
      <path
        d="M0 0 L1440 0 L1440 27 C1404 34 1382 24 1350 31 C1322 37 1298 24 1268 32 C1232 42 1206 28 1174 33 C1140 38 1118 24 1084 30 C1050 36 1024 26 994 34 C960 43 934 29 902 32 C868 35 842 23 812 31 C778 39 752 25 720 32 C690 38 664 26 632 33 C598 41 572 27 540 31 C508 35 482 23 452 30 C418 37 392 25 360 34 C330 42 302 28 270 31 C238 34 212 23 182 30 C148 38 122 26 90 32 C60 37 30 26 0 31 Z"
        fill={fill}
      />
    </svg>
  );
}

export function WaxSeal({
  className = "",
  size = 86,
  children,
}: {
  className?: string;
  size?: number;
  children?: ReactNode;
}) {
  const style = { "--seal-size": `${size}px` } as CSSProperties;
  return (
    <span className={`wax-seal ${className}`} style={style} aria-hidden="true">
      <span className="wax-seal-inner">{children ?? <HeartIcon />}</span>
    </span>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  light = false,
  align = "center",
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
  align?: "center" | "left";
  children?: ReactNode;
}) {
  return (
    <header className={`section-heading ${light ? "section-heading--light" : ""} ${align === "left" ? "section-heading--left" : ""}`}>
      <p className="section-eyebrow">
        <SparkleIcon className="section-eyebrow-spark" />
        {eyebrow}
        <SparkleIcon className="section-eyebrow-spark" />
      </p>
      <h2 id={id} className="section-title">{title}</h2>
      <span className="section-flourish" aria-hidden="true">
        <span />
        <HeartIcon />
        <span />
      </span>
      {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
      {children}
    </header>
  );
}

export function MilestoneGlyph({ icon, className = "" }: { icon: MilestoneIcon; className?: string }) {
  switch (icon) {
    case "heart":
      return <HeartIcon className={className} />;
    case "flower":
      return <FlowerIcon className={className} />;
    case "coffee":
      return <CoffeeIcon className={className} />;
    case "camera":
      return <CameraIcon className={className} />;
    case "star":
      return <StarIcon className={className} />;
    case "home":
      return <HomeIcon className={className} />;
    case "ring":
      return <RingIcon className={className} />;
    case "spark":
    default:
      return <SparkleIcon className={className} />;
  }
}

export function PressedSprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 220" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M80 212C84 164 84 118 76 70C72 48 68 32 72 12" />
        <path d="M78 150C100 134 118 122 132 102" />
        <path d="M82 128C62 112 44 98 34 78" />
        <path d="M82 92C100 78 114 64 122 46" />
        <path d="M76 68C62 54 52 42 48 26" />
      </g>
      <g fill="currentColor" opacity="0.82">
        <path d="M72 12C86 24 94 40 88 58 72 48 64 32 72 12Z" />
        <path d="M132 102C112 98 98 106 92 122 112 124 126 116 132 102Z" />
        <path d="M34 78C52 78 68 86 74 102 54 102 40 94 34 78Z" />
        <path d="M122 46C106 50 94 64 94 82 110 76 120 62 122 46Z" />
        <path d="M48 26C64 34 74 50 70 68 54 58 46 44 48 26Z" />
        <path d="M90 134C108 128 124 132 138 146 120 150 102 146 90 134Z" opacity="0.65" />
        <path d="M52 118C36 116 22 122 12 134 28 138 44 132 52 118Z" opacity="0.65" />
      </g>
    </svg>
  );
}
