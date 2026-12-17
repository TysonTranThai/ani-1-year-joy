/**
 * GitHub Pages can serve a project site under a subpath, such as /ani-1-year-joy.
 * The custom domain serves from the root. Set NEXT_PUBLIC_BASE_PATH when a subpath is used.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const PUBLIC_ASSET_PREFIXES = ["/images/", "/videos/", "/audio/", "/api/media/"];

export function assetPath(path: string): string {
  if (!BASE_PATH || !path.startsWith("/") || path.startsWith("//")) return path;
  if (path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}

export function prefixAssetPaths<T>(value: T): T {
  if (!BASE_PATH) return value;
  if (typeof value === "string") {
    if (!PUBLIC_ASSET_PREFIXES.some((prefix) => value.startsWith(prefix))) return value;
    return assetPath(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => prefixAssetPaths(item)) as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, prefixAssetPaths(item)]),
    ) as T;
  }
  return value;
}
