"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { hasBracketPlaceholder, recomputePlaceholders } from "@/lib/schema";
import type { ContentResponse, SiteContentDocument } from "@/lib/types";
import { WaxSeal } from "../Decor";
import {
  ChatIcon,
  CheckIcon,
  CloseIcon,
  EditIcon,
  EnvelopeIcon,
  EyeIcon,
  HeartIcon,
  ImageIcon,
  LockIcon,
  LogOutIcon,
  MusicNoteIcon,
  RefreshIcon,
  SparkleIcon,
  StarIcon,
} from "../icons";
import { AlbumPanel } from "./AlbumPanel";
import { ChaptersPanel } from "./ChaptersPanel";
import { ChatsPanel } from "./ChatsPanel";
import { FinalePanel, JournalPanel, LetterPanel } from "./JournalPanels";
import { ReasonsPanel } from "./ReasonsPanel";
import { SongsPanel } from "./SongsPanel";
import { StoryPanel } from "./StoryPanel";
import type { UpdateFn } from "./types";
import { AdminApiError } from "./upload";

const TABS = [
  { id: "journal", label: "Cover & Hero", icon: EditIcon },
  { id: "letter", label: "Letter", icon: EnvelopeIcon },
  { id: "story", label: "Our Story", icon: HeartIcon },
  { id: "chapters", label: "Chapters", icon: HeartIcon },
  { id: "chats", label: "First Chats", icon: ChatIcon },
  { id: "album", label: "Scrapbook", icon: ImageIcon },
  { id: "songs", label: "Songs", icon: MusicNoteIcon },
  { id: "reasons", label: "Reasons", icon: SparkleIcon },
  { id: "finale", label: "Finale", icon: StarIcon },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface Notice {
  kind: "success" | "error";
  text: string;
  details?: string[];
}

async function readApiError(response: Response): Promise<AdminApiError> {
  let message = "Something went wrong. Please try again.";
  let details: string[] | undefined;
  try {
    const data = (await response.json()) as { error?: unknown; details?: unknown };
    if (typeof data.error === "string" && data.error) message = data.error;
    if (Array.isArray(data.details)) {
      details = data.details.filter((entry): entry is string => typeof entry === "string");
    }
  } catch {
    // Keep the fallback when the server does not return JSON.
  }
  return new AdminApiError(message, response.status, details);
}

function formatSavedTime(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function tabStillHasSamples(tab: TabId, content: SiteContentDocument): boolean {
  switch (tab) {
    case "journal":
      return (
        hasBracketPlaceholder(content.site.partnerName) ||
        hasBracketPlaceholder(content.site.fromName)
      );
    case "letter":
      return content.letter.placeholder;
    case "album":
      return content.album.placeholder;
    case "story":
      return content.timeline.placeholder;
    case "chapters":
      return (
        content.beginning.placeholder ||
        content.fiveDays.placeholder ||
        content.firsts.placeholder ||
        content.night.placeholder
      );
    case "chats":
      return content.chats.placeholder;
    case "songs":
      return content.music.placeholder;
    case "reasons":
      return content.reasons.placeholder;
    case "finale":
      return content.finale.placeholder;
    default:
      return false;
  }
}

export default function AdminApp() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [content, setContent] = useState<SiteContentDocument | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [source, setSource] = useState<"default" | "saved">("default");
  const [activeTab, setActiveTab] = useState<TabId>("journal");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const loadEditorContent = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/admin/content", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) {
        const error = await readApiError(response);
        if (response.status === 401) {
          setAuthed(false);
          setSessionMessage("Your session expired. Please sign in again.");
        } else {
          setNotice({ kind: "error", text: error.message, details: error.details });
        }
        return false;
      }
      const data = (await response.json()) as ContentResponse;
      setContent(data.content);
      setUpdatedAt(data.updatedAt);
      setSource(data.source);
      setDirty(false);
      return true;
    } catch {
      setNotice({ kind: "error", text: "Could not load the journal content. Check your connection and try again." });
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/admin/session", {
          credentials: "same-origin",
          cache: "no-store",
        });
        const data = (await response.json()) as { authenticated?: boolean; configured?: boolean };
        if (cancelled) return;
        setConfigured(data.configured !== false);
        if (data.authenticated) {
          const ok = await loadEditorContent();
          if (!cancelled && ok) setAuthed(true);
        }
      } catch {
        if (!cancelled) {
          setLoginError("Could not reach the editor server. Check your connection and try again.");
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadEditorContent]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuthed(false);
      setContent(null);
      setDirty(false);
      setConfirmReset(false);
      setSessionMessage("Your session expired. Please sign in again.");
    };
    window.addEventListener("admin:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("admin:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  const update = useCallback<UpdateFn>((mutator) => {
    setContent((previous) => {
      if (!previous) return previous;
      const draft = JSON.parse(JSON.stringify(previous)) as SiteContentDocument;
      mutator(draft);
      return recomputePlaceholders(draft);
    });
    setDirty(true);
    setNotice(null);
    setConfirmReset(false);
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password) {
      setLoginError("Enter your password.");
      return;
    }
    setLoginBusy(true);
    setLoginError(null);
    setSessionMessage(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const error = await readApiError(response);
        if (response.status === 503) setConfigured(false);
        setLoginError(error.message);
        return;
      }
      setPassword("");
      const ok = await loadEditorContent();
      if (ok) setAuthed(true);
    } catch {
      setLoginError("Could not reach the editor server. Please try again.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    if (dirty && !window.confirm("You have unsaved changes. Log out without saving?")) return;
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // Local state is still cleared below; reloading will show the real session.
    }
    setAuthed(false);
    setContent(null);
    setDirty(false);
    setNotice(null);
    setConfirmReset(false);
    setActiveTab("journal");
    setSessionMessage(null);
  }

  async function handleSave() {
    if (!content || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!response.ok) {
        const error = await readApiError(response);
        if (response.status === 401) {
          setAuthed(false);
          setSessionMessage("Your session expired. Please sign in again. Your changes are still here if you sign back in.");
          return;
        }
        setNotice({ kind: "error", text: error.message, details: error.details });
        return;
      }
      const data = (await response.json()) as ContentResponse;
      setContent(data.content);
      setUpdatedAt(data.updatedAt);
      setSource(data.source);
      setDirty(false);
      setNotice({ kind: "success", text: "Saved. Open or refresh the journal to see your changes." });
    } catch {
      setNotice({ kind: "error", text: "Could not reach the server. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  async function performReset() {
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/content", {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!response.ok) {
        const error = await readApiError(response);
        if (response.status === 401) {
          setAuthed(false);
          setSessionMessage("Your session expired. Please sign in again.");
          return;
        }
        setNotice({ kind: "error", text: error.message, details: error.details });
        return;
      }
      const data = (await response.json()) as ContentResponse;
      setContent(data.content);
      setUpdatedAt(data.updatedAt);
      setSource(data.source);
      setDirty(false);
      setConfirmReset(false);
      setNotice({ kind: "success", text: "Everything is back to the default Joy journal." });
    } catch {
      setNotice({ kind: "error", text: "Could not reset the journal. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  }

  const savedLabel = useMemo(() => {
    if (dirty) return "Unsaved changes";
    if (source === "saved" && updatedAt) return `Saved ${formatSavedTime(updatedAt)}`;
    return "Default journal — not saved yet";
  }, [dirty, source, updatedAt]);

  // ---------- Checking session ----------
  if (checking) {
    return (
      <div className="admin-login-stage">
        <div className="admin-login-card admin-login-card--loading">
          <span className="admin-spinner" aria-hidden="true" />
          <p>Checking your session...</p>
        </div>
      </div>
    );
  }

  // ---------- Login screen ----------
  if (!authed) {
    return (
      <div className="admin-login-stage">
        <div className="admin-login-gingham admin-login-gingham--top" aria-hidden="true" />
        <div className="admin-login-gingham admin-login-gingham--bottom" aria-hidden="true" />
        <main className="admin-login-card">
          <WaxSeal size={76} className="admin-login-seal">
            <HeartIcon />
          </WaxSeal>
          <p className="admin-login-eyebrow">Private journal editor</p>
          <h1>Welcome back, lovebird.</h1>
          <p className="admin-login-copy">
            This little room is just for you. Enter the password to update Joy&apos;s letter, add your real photos and first
            chat screenshots, and keep the scrapbook growing.
          </p>

          {!configured ? (
            <p className="admin-alert admin-alert--error" role="alert">
              The editor is locked because the <strong>ADMIN_PASSWORD</strong> secret is not set on the server yet. Add the
              secret, then reload this page.
            </p>
          ) : null}

          <form className="admin-login-form" onSubmit={handleLogin}>
            <label className="admin-field" htmlFor="admin-password">
              <span className="admin-field-label">Editor password</span>
              <span className="admin-password-wrap">
                <input
                  id="admin-password"
                  className="admin-input admin-input--password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  autoFocus
                  disabled={!configured || loginBusy}
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={!configured}
                >
                  <EyeIcon off={showPassword} />
                </button>
              </span>
            </label>

            {sessionMessage ? (
              <p className="admin-alert admin-alert--info" role="status">
                {sessionMessage}
              </p>
            ) : null}
            {loginError ? (
              <p className="admin-error" role="alert">
                {loginError}
              </p>
            ) : null}

            <button
              type="submit"
              className="admin-btn admin-btn--wine admin-btn--wide admin-login-submit"
              disabled={loginBusy || !password || !configured}
            >
              <LockIcon />
              {loginBusy ? "Checking..." : "Unlock the editor"}
            </button>
          </form>

          <p className="admin-login-foot">
            Only you have the password. Your partner only sees the journal.
            <a href="/">Back to the journal</a>
          </p>
        </main>
      </div>
    );
  }

  // ---------- Editor shell ----------
  if (!content) {
    return (
      <div className="admin-login-stage">
        <div className="admin-login-card admin-login-card--loading">
          <span className="admin-spinner" aria-hidden="true" />
          <p>Opening your journal...</p>
        </div>
      </div>
    );
  }

  let panel: ReactNode = null;
  switch (activeTab) {
    case "journal":
      panel = <JournalPanel content={content} update={update} />;
      break;
    case "letter":
      panel = <LetterPanel content={content} update={update} />;
      break;
    case "album":
      panel = <AlbumPanel content={content} update={update} />;
      break;
    case "story":
      panel = <StoryPanel content={content} update={update} />;
      break;
    case "chapters":
      panel = <ChaptersPanel content={content} update={update} />;
      break;
    case "chats":
      panel = <ChatsPanel content={content} update={update} />;
      break;
    case "songs":
      panel = <SongsPanel content={content} update={update} />;
      break;
    case "reasons":
      panel = <ReasonsPanel content={content} update={update} />;
      break;
    case "finale":
      panel = <FinalePanel content={content} update={update} />;
      break;
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand">
            <span className="admin-brand-seal" aria-hidden="true">
              <HeartIcon />
            </span>
            <div>
              <p className="admin-brand-eyebrow">Private journal editor</p>
              <p className="admin-brand-title">For Joy · 18.12.2026</p>
            </div>
          </div>
          <div className="admin-header-actions">
            <a href="/" target="_blank" rel="noreferrer" className="admin-btn admin-btn--small admin-btn--ghost-light">
              <EyeIcon />
              View journal
            </a>
            <button type="button" className="admin-btn admin-btn--small admin-btn--ghost-light" onClick={handleLogout}>
              <LogOutIcon />
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="admin-topbar">
        <div className="admin-topbar-inner">
          <nav className="admin-tabs" aria-label="Editor sections">
            {TABS.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-tab ${isActive ? "is-active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <TabIcon />
                  <span>{tab.label}</span>
                  {tabStillHasSamples(tab.id, content) ? (
                    <span className="admin-tab-dot" title="Still has sample content" aria-label="Still has sample content" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="admin-toolbar">
            <p className={`admin-status ${dirty ? "admin-status--dirty" : ""}`} aria-live="polite">
              {dirty ? <span className="admin-status-dot" aria-hidden="true" /> : <CheckIcon />}
              <span>{savedLabel}</span>
            </p>
            <div className="admin-toolbar-actions">
              {confirmReset ? (
                <div className="admin-confirm" role="group" aria-label="Confirm reset">
                  <span>Erase everything?</span>
                  <button type="button" className="admin-btn admin-btn--small admin-btn--danger" onClick={performReset} disabled={saving}>
                    Yes, reset
                  </button>
                  <button type="button" className="admin-btn admin-btn--small admin-btn--ghost" onClick={() => setConfirmReset(false)} disabled={saving}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="admin-btn admin-btn--small admin-btn--ghost"
                  onClick={() => setConfirmReset(true)}
                  disabled={saving}
                >
                  <RefreshIcon />
                  Reset to sample
                </button>
              )}
              <button
                type="button"
                className="admin-btn admin-btn--wine"
                onClick={handleSave}
                disabled={saving || !dirty}
              >
                <CheckIcon />
                {saving ? "Saving..." : dirty ? "Save changes" : "All saved"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="admin-main">
        <div className="admin-main-inner">
          {notice ? (
            <div className={`admin-alert admin-alert--${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
              <div>
                <p>{notice.text}</p>
                {notice.details && notice.details.length > 0 ? (
                  <ul>
                    {notice.details.map((detail, index) => (
                      <li key={index}>{detail}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <button type="button" className="admin-alert-close" onClick={() => setNotice(null)} aria-label="Dismiss message">
                <CloseIcon />
              </button>
            </div>
          ) : null}

          {panel}
        </div>
      </main>

      <footer className="admin-footer">
        <div className="admin-footer-inner">
          <span>
            <HeartIcon />
            Saved privately in your journal. Open the journal in a new tab after saving to see the changes.
          </span>
          <span>For Joy · 18.12.2026</span>
        </div>
      </footer>
    </div>
  );
}
