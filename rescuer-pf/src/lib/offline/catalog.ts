/**
 * Catalog of downloadable offline map packs, grouped by country.
 *
 * Each pack is ONE .pmtiles file that you generate with scripts/make-packs.sh
 * and upload to your own hosting. The `id` must match the file name:
 *   `${BASE_URL}/${id}.pmtiles`
 *
 * To add a state or a whole new country, add an entry here, add a matching
 * line in scripts/make-packs.sh, and upload the generated file.
 */

export type Bbox = [west: number, south: number, east: number, north: number];

export interface MapPack {
  id: string;
  name: string;
  bbox: Bbox;
  url: string;
  /** Bump this when you regenerate the file; installed devices will offer "Update". */
  version: string;
  /** Highest zoom stored in the file. Must match --maxzoom used in make-packs.sh. */
  maxZoom: number;
  /** Optional, shown before download. Fill in from `ls -lh out/` after generating. */
  sizeMB?: number;
}

export interface Country {
  code: string;
  name: string;
  packs: MapPack[];
}

// Testing: your PC serves the folder with `npx http-server . -p 8080 --cors`.
// Your phone must be on the same Wi-Fi. Later, replace this with an https
// address on your own hosting (S3, R2, your server...).
const BASE_URL = 'http://192.168.0.193:8080';
const MAX_ZOOM = 12;
const VERSION = '2026-10';

function pack(id: string, name: string, bbox: Bbox, extra?: Partial<MapPack>): MapPack {
  return { id, name, bbox, version: VERSION, maxZoom: MAX_ZOOM, url: `${BASE_URL}/${id}.pmtiles`, ...extra };
}

// Bounding boxes are rough rectangles (west, south, east, north). Check them
// against the real borders before you ship.
export const COUNTRIES: Country[] = [
  {
    code: 'IN',
    name: 'India',
    packs: [
      pack('in-all', 'All of India', [68.0, 6.7, 97.5, 37.1]),
      pack('in-telangana', 'Telangana', [77.2, 15.8, 81.8, 19.95], { sizeMB: 30 }),
      pack('in-gujarat', 'Gujarat', [68.1, 20.1, 74.5, 24.7]),
    ],
  },
];

export const ALL_PACKS: MapPack[] = COUNTRIES.flatMap((c) => c.packs);

export function findPack(id: string): MapPack | undefined {
  return ALL_PACKS.find((p) => p.id === id);
}

// ---------- coverage helpers ----------

export function pointInBbox([w, s, e, n]: Bbox, lng: number, lat: number): boolean {
  return lng >= w && lng <= e && lat >= s && lat <= n;
}

const intersects = (a: Bbox, b: Bbox) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
const contains = (outer: Bbox, inner: Bbox) =>
  outer[0] <= inner[0] && outer[1] <= inner[1] && outer[2] >= inner[2] && outer[3] >= inner[3];
const area = (b: Bbox) => (b[2] - b[0]) * (b[3] - b[1]);

/**
 * From the installed packs, pick the ones to draw for this area.
 * A pack that sits fully inside a bigger installed pack is skipped
 * (e.g. "Telangana" is not drawn again when "All of India" is installed).
 */
export function selectPacks(installedIds: string[], areaOfInterest: Bbox): MapPack[] {
  const hits = installedIds
    .map(findPack)
    .filter((p): p is MapPack => !!p && intersects(p.bbox, areaOfInterest));
  return hits.filter((p) => !hits.some((o) => o.id !== p.id && contains(o.bbox, p.bbox) && area(o.bbox) > area(p.bbox)));
}