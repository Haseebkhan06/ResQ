import { layers, namedFlavor } from '@protomaps/basemaps';

/** Plain MapLibre style JSON. It is sent to the WebView as-is. */
export type OfflineMapStyle = Record<string, unknown>;

export interface PackFile {
  id: string;
  /** Changes when the pack is re-downloaded, so the WebView drops its cached copy. */
  version: string;
  maxZoom: number;
}

/** Name the WebView uses for a pack: "<id>@<version>". */
export const packSourceKey = (p: PackFile) => `${p.id}@${p.version}`;
/** Back to the pack id, to find the file on disk. */
export const packIdFromKey = (key: string) => key.split('@')[0];

const flavor = namedFlavor('light');

/**
 * Builds a style that draws land, water, parks, buildings, roads and boundaries
 * from the downloaded pack files. The WebView reads each pack through the
 * `pmtiles://<id>@<version>` URL (see mapHtml.ts for how the bytes are fetched).
 *
 * Text and icon (symbol) layers are left out on purpose: they need font and
 * sprite files, which would be fetched from the internet and fail offline.
 * To add place and road names later, bundle the glyph .pbf files in the app,
 * add a `glyphs` URL here, and stop filtering out `symbol` layers.
 */
export function buildOfflineStyle(packs: PackFile[]): OfflineMapStyle {
  const sources: Record<string, unknown> = {};
  const styleLayers: unknown[] = [
    { id: 'background', type: 'background', paint: { 'background-color': flavor.background } },
  ];

  for (const pack of packs) {
    const sourceId = `pack-${pack.id}`;
    sources[sourceId] = {
      type: 'vector',
      url: `pmtiles://${packSourceKey(pack)}`,
      maxzoom: pack.maxZoom,
      attribution: 'Protomaps © OpenStreetMap',
    };

    for (const layer of layers(sourceId, flavor)) {
      if (layer.type === 'symbol' || layer.type === 'background') continue;
      styleLayers.push({ ...layer, id: `${sourceId}:${layer.id}` });
    }
  }

  return { version: 8, name: 'rescuer-offline', sources, layers: styleLayers };
}