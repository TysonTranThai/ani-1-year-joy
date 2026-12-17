import type { SiteContentDocument } from "@/lib/types";

export type UpdateFn = (mutator: (draft: SiteContentDocument) => void) => void;

export interface EditorPanelProps {
  content: SiteContentDocument;
  update: UpdateFn;
}

export function makeId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}
