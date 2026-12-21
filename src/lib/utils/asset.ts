const raw = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/$/, "");
const base = raw && !raw.startsWith("/") ? `/${raw}` : raw;

/** Prefix aset statis dengan basePath GitHub Pages. */
export function assetPath(path: string): string {
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
