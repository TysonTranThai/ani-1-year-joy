import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function HeartIcon({ filled = true, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...props}>
      <path
        d="M12 20.2C7.2 16.9 3.4 13.9 3.4 9.4A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.6 2.8c0 4.5-3.8 7.5-8.6 10.8Z"
        fill={filled ? "currentColor" : "none"}
      />
    </Svg>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2.8c.9 5.3 3.1 7.5 8.4 8.4-5.3.9-7.5 3.1-8.4 8.4-.9-5.3-3.1-7.5-8.4-8.4 5.3-.9 7.5-3.1 8.4-8.4Z" fill="currentColor" stroke="none" />
      <path d="M19 16.4c.3 1.7 1 2.4 2.7 2.7-1.7.3-2.4 1-2.7 2.7-.3-1.7-1-2.4-2.7-2.7 1.7-.3 2.4-1 2.7-2.7Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function EnvelopeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.2" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </Svg>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5.2 5.5h13.6a2 2 0 0 1 2 2v8.2a2 2 0 0 1-2 2h-7.2L7 21v-3.3H5.2a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z" />
      <path d="M8 10h8M8 13.5h5" />
    </Svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8.2 5.4v13.2a.7.7 0 0 0 1.1.6l10-6.6a.7.7 0 0 0 0-1.2l-10-6.6a.7.7 0 0 0-1.1.6Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.8" y="5" width="4.2" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function PrevIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 5.5v13" />
      <path d="M18 6.2v11.6a.7.7 0 0 1-1.1.6l-8.2-5.8a.7.7 0 0 1 0-1.2l8.2-5.8a.7.7 0 0 1 1.1.6Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function NextIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M18 5.5v13" />
      <path d="M6 6.2v11.6a.7.7 0 0 0 1.1.6l8.2-5.8a.7.7 0 0 0 0-1.2L7.1 5.6a.7.7 0 0 0-1.1.6Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 12h15M13.5 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.5v15M6 13.5l6 6 6-6" />
    </Svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
    </Svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.4" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7M12 14.5v2.5" />
    </Svg>
  );
}

export function FlowerIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
      <path d="M12 9.2c-2.2-2.7-1.9-5.5.1-5.9 2 .4 2.2 3.2 0 5.9ZM14.8 12c2.7-2.2 5.5-1.9 5.9.1-.4 2-3.2 2.2-5.9 0ZM12 14.8c2.2 2.7 1.9 5.5-.1 5.9-2-.4-2.2-3.2 0-5.9ZM9.2 12c-2.7 2.2-5.5 1.9-5.9-.1.4-2 3.2-2.2 5.9 0Z" />
      <path d="M12 17.5V22" />
      <path d="M12 20c1.8-.1 3.2-1.3 3.8-2.8-1.8 0-3.1.9-3.8 2.8Z" />
    </Svg>
  );
}

export function MusicNoteIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 17.5V6.2l9-2v11.3" />
      <ellipse cx="6.5" cy="17.5" rx="2.5" ry="2.2" fill="currentColor" stroke="none" />
      <ellipse cx="15.5" cy="15.5" rx="2.5" ry="2.2" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function SpeakerIcon({ muted = false, ...props }: IconProps & { muted?: boolean }) {
  return (
    <Svg {...props}>
      <path d="M3.5 9.4h3.1L10.8 6v12l-4.2-3.4H3.5a1.2 1.2 0 0 1-1.2-1.2v-2.8a1.2 1.2 0 0 1 1.2-1.2Z" fill="currentColor" stroke="none" />
      {muted ? (
        <path d="m15.2 9.4 5.3 5.2M20.5 9.4l-5.3 5.2" />
      ) : (
        <>
          <path d="M14.6 9.3a3.8 3.8 0 0 1 0 5.4" />
          <path d="M17.4 6.7a7.6 7.6 0 0 1 0 10.6" />
        </>
      )}
    </Svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.8 12.2h8.8L17.2 7M10 11v4.5M14 11v4.5" />
    </Svg>
  );
}

export function UpIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Svg>
  );
}

export function DownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 6.5" />
    </Svg>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 16V4.5M7.5 8.5 12 4l4.5 4.5M4.5 15.5v2.7a1.8 1.8 0 0 0 1.8 1.8h11.4a1.8 1.8 0 0 0 1.8-1.8v-2.7" />
    </Svg>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14 4.5h3.7a1.8 1.8 0 0 1 1.8 1.8v11.4a1.8 1.8 0 0 1-1.8 1.8H14M10 8l-4 4 4 4M6 12h10" />
    </Svg>
  );
}

export function EyeIcon({ off = false, ...props }: IconProps & { off?: boolean }) {
  return (
    <Svg {...props}>
      <path d="M2.8 12S6.2 5.5 12 5.5 21.2 12 21.2 12 17.8 18.5 12 18.5 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.8" />
      {off ? <path d="M4.5 4.5l15 15" /> : null}
    </Svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19.5 8.5A8 8 0 1 0 20 15" />
      <path d="M19.8 4.5v4.2h-4.2" />
    </Svg>
  );
}

export function ReplayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" />
      <path d="M4.3 4.5v4.2h4.2" />
    </Svg>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.2" />
      <circle cx="9" cy="9.5" r="1.5" />
      <path d="m4.5 17 4.8-4.5 3.6 3.3 2.8-2.4 3.8 3.6" />
    </Svg>
  );
}

export function CoffeeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 9h11v5.5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9ZM16 10.5h1.8a2.4 2.4 0 0 1 0 4.8H16" />
      <path d="M8 5.8c-.6.8-.6 1.4 0 2.2M12 5.8c-.6.8-.6 1.4 0 2.2" />
    </Svg>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8.5h3l1.4-2.2h7.2L17 8.5h3a1 1 0 0 1 1 1v8.7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.2" r="3.4" />
    </Svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />
    </Svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 11.2 12 4l8 7.2M6 9.8v9.2h12V9.8" />
      <path d="M10 19v-5h4v5" />
    </Svg>
  );
}

export function RingIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="14.5" r="5.5" />
      <path d="m9 5.5 3 4 3-4M9 5.5l1.3-2h3.4L15 5.5" />
    </Svg>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 19.5h4l10.2-10.2a2.1 2.1 0 0 0 0-3l-1-1a2.1 2.1 0 0 0-3 0L4.5 15.5v4Z" />
      <path d="m13.5 6.5 4 4" />
    </Svg>
  );
}
