"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  DownIcon,
  HeartIcon,
  ImageIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
  UpIcon,
} from "../icons";
import { AdminApiError, uploadImage } from "./upload";

export function PanelIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="admin-panel-intro">
      <p className="admin-panel-eyebrow">
        <HeartIcon />
        {eyebrow}
      </p>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  wide = false,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`admin-field ${wide ? "admin-field--wide" : ""}`}>
      <span className="admin-field-label">{label}</span>
      {children}
      {hint ? <span className="admin-field-hint">{hint}</span> : null}
    </label>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
  maxLength,
  type = "text",
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
  type?: "text" | "url" | "date" | "email";
  wide?: boolean;
}) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <input
        className="admin-input"
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  placeholder,
  maxLength,
  rows = 4,
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  wide?: boolean;
}) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <textarea
        className="admin-input admin-textarea"
        rows={rows}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function SubCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="admin-subcard">
      <div className="admin-subcard-head">
        <h3>{title}</h3>
        {description ? <p>{description}</p> : null}
      </div>
      <div className="admin-grid">{children}</div>
    </section>
  );
}

export function RepeaterCard({
  index,
  title,
  subtitle,
  isSample = false,
  canRemove = true,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onRemove,
  children,
}: {
  index: number;
  title: string;
  subtitle?: string;
  isSample?: boolean;
  canRemove?: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <article className="admin-repeater-card">
      <header className="admin-repeater-head">
        <span className="admin-repeater-index">{String(index + 1).padStart(2, "0")}</span>
        <div className="admin-repeater-titles">
          <h4>
            {title}
            {isSample ? <span className="sample-chip sample-chip--small">Sample</span> : null}
          </h4>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        <div className="admin-repeater-actions">
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            aria-label={`Move ${title} ${index + 1} up`}
            title="Move up"
          >
            <UpIcon />
          </button>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            aria-label={`Move ${title} ${index + 1} down`}
            title="Move down"
          >
            <DownIcon />
          </button>
          <button
            type="button"
            className="admin-icon-btn admin-icon-btn--danger"
            onClick={onRemove}
            disabled={!canRemove}
            aria-label={`Remove ${title} ${index + 1}`}
            title={canRemove ? "Remove" : "At least one item is needed"}
          >
            <TrashIcon />
          </button>
        </div>
      </header>
      <div className="admin-grid">{children}</div>
    </article>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  hint,
  maxDimension = 1600,
  allowClear = false,
  variant = "photo",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  maxDimension?: number;
  allowClear?: boolean;
  variant?: "photo" | "artwork";
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded = await uploadImage(file, maxDimension);
      onChange(uploaded.url);
    } catch (reason: unknown) {
      setError(
        reason instanceof AdminApiError || reason instanceof Error
          ? reason.message
          : "The image could not be uploaded.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-field admin-field--wide">
      <span className="admin-field-label">{label}</span>
      <div className={`admin-image-upload ${variant === "artwork" ? "admin-image-upload--artwork" : ""}`}>
        <div className="admin-image-preview">
          {value ? <img src={value} alt="" /> : <ImageIcon />}
        </div>
        <div className="admin-image-controls">
          <div className="admin-upload-buttons">
            <button
              type="button"
              className="admin-btn admin-btn--small admin-btn--wine"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <UploadIcon />
              {busy ? "Uploading..." : value ? "Replace image" : "Upload image"}
            </button>
            {allowClear && value ? (
              <button
                type="button"
                className="admin-btn admin-btn--small admin-btn--ghost"
                onClick={() => onChange("")}
                disabled={busy}
              >
                Remove
              </button>
            ) : null}
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={handleFile}
              tabIndex={-1}
            />
          </div>
          <input
            className="admin-input admin-input--compact"
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="/images/... or upload a file"
            aria-label={`${label} — image link`}
            spellCheck={false}
          />
        </div>
      </div>
      {hint ? <span className="admin-field-hint">{hint}</span> : null}
      {error ? <span className="admin-inline-error" role="alert">{error}</span> : null}
    </div>
  );
}

export function AddButton({
  label,
  onClick,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button type="button" className="admin-add-btn" onClick={onClick} disabled={disabled}>
      <PlusIcon />
      {label}
    </button>
  );
}

export function moveItem<T>(list: T[], index: number, delta: number): void {
  const target = index + delta;
  if (target < 0 || target >= list.length) return;
  const [item] = list.splice(index, 1);
  list.splice(target, 0, item);
}
