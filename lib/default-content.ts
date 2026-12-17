import rawDefaultContent from "../content/default-content.json";
import { prefixAssetPaths } from "./asset-path";
import { validateContent } from "./schema";
import type { SiteContentDocument } from "./types";

export function getDefaultContent(): SiteContentDocument {
  const result = validateContent(rawDefaultContent);
  if (!result.ok) {
    throw new Error(`Default content is invalid: ${result.errors.join(" ")}`);
  }
  return prefixAssetPaths(result.content);
}
