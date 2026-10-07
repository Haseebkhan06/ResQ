import * as FS from 'expo-file-system/legacy';
import { useEffect, useSyncExternalStore } from 'react';

import type { MapPack } from './catalog';

/**
 * Downloads, stores and removes offline map packs.
 * Files live in <documentDirectory>/maps/<id>.pmtiles, with a manifest.json
 * recording what is installed. Uses the legacy expo-file-system API because it
 * gives download progress; swap it out if you move to the new File API.
 */

const MAPS_DIR = `${FS.documentDirectory}maps/`;
const MANIFEST_URI = `${MAPS_DIR}manifest.json`;
// base64 of the ASCII bytes "PMTiles" (every PMTiles file starts with this)
const PMTILES_MAGIC_B64 = 'UE1UaWxlcw==';

export interface InstalledPack {
  id: string;
  version: string;
  bytes: number;
  installedAt: number;
}
type Manifest = Record<string, InstalledPack>;

// ---------- tiny external store so every screen sees the same state ----------

let installed: Manifest = {};
let progress: Record<string, number> = {};
let ready = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function setInstalled(next: Manifest) {
  installed = next;
  emit();
}
function setProgress(id: string, value: number | null) {
  const next = { ...progress };
  if (value === null) delete next[id];
  else next[id] = value;
  progress = next;
  emit();
}

// ---------- files ----------

export const packFileUri = (id: string) => `${MAPS_DIR}${id}.pmtiles`;

async function saveManifest() {
  await FS.writeAsStringAsync(MANIFEST_URI, JSON.stringify(installed));
}

async function ensureLoaded() {
  if (ready) return;
  await FS.makeDirectoryAsync(MAPS_DIR, { intermediates: true }).catch(() => {});

  let manifest: Manifest = {};
  try {
    manifest = JSON.parse(await FS.readAsStringAsync(MANIFEST_URI));
  } catch {
    manifest = {};
  }

  // Forget packs whose file is gone, and clear half-finished downloads.
  for (const id of Object.keys(manifest)) {
    const info = await FS.getInfoAsync(packFileUri(id));
    if (!info.exists) delete manifest[id];
  }
  for (const name of await FS.readDirectoryAsync(MAPS_DIR).catch(() => [] as string[])) {
    if (name.endsWith('.part')) await FS.deleteAsync(`${MAPS_DIR}${name}`, { idempotent: true });
  }

  installed = manifest;
  ready = true;
  emit();
}

async function assertIsPmtiles(uri: string) {
  const head = await FS.readAsStringAsync(uri, {
    encoding: FS.EncodingType.Base64,
    position: 0,
    length: 7,
  });
  if (head !== PMTILES_MAGIC_B64) {
    throw new Error('The downloaded file is not a valid map pack. Check the pack URL.');
  }
}

// ---------- actions ----------

const active = new Map<string, FS.DownloadResumable>();
const cancelled = new Set<string>();

export async function downloadPack(pack: MapPack): Promise<void> {
  await ensureLoaded();
  if (active.has(pack.id)) return;

  if (pack.sizeMB) {
    const free = await FS.getFreeDiskStorageAsync();
    if (free < pack.sizeMB * 1.2 * 1024 * 1024) {
      throw new Error(`Not enough free storage. ${pack.name} needs about ${pack.sizeMB} MB.`);
    }
  }

  const part = `${packFileUri(pack.id)}.part`;
  await FS.deleteAsync(part, { idempotent: true });

  const task = FS.createDownloadResumable(pack.url, part, {}, ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
    if (totalBytesExpectedToWrite > 0) setProgress(pack.id, totalBytesWritten / totalBytesExpectedToWrite);
  });
  active.set(pack.id, task);
  cancelled.delete(pack.id);
  setProgress(pack.id, 0);

  try {
    const res = await task.downloadAsync();
    if (cancelled.has(pack.id)) return;
    if (!res || res.status < 200 || res.status >= 300) {
      throw new Error(`Download failed (HTTP ${res?.status ?? 'no response'}). Check your connection and try again.`);
    }
    await assertIsPmtiles(part);

    // Replace the old version only after the new one is complete.
    const dest = packFileUri(pack.id);
    await FS.deleteAsync(dest, { idempotent: true });
    await FS.moveAsync({ from: part, to: dest });
    const info = await FS.getInfoAsync(dest);

    setInstalled({
      ...installed,
      [pack.id]: {
        id: pack.id,
        version: pack.version,
        bytes: info.exists ? info.size : 0,
        installedAt: Date.now(),
      },
    });
    await saveManifest();
  } finally {
    active.delete(pack.id);
    setProgress(pack.id, null);
    await FS.deleteAsync(part, { idempotent: true }).catch(() => {});
  }
}

export async function cancelDownload(id: string): Promise<void> {
  const task = active.get(id);
  if (!task) return;
  cancelled.add(id);
  await task.pauseAsync().catch(() => {});
  active.delete(id);
  setProgress(id, null);
  await FS.deleteAsync(`${packFileUri(id)}.part`, { idempotent: true }).catch(() => {});
}

export async function removePack(id: string): Promise<void> {
  await ensureLoaded();
  await FS.deleteAsync(packFileUri(id), { idempotent: true });
  const { [id]: _removed, ...rest } = installed;
  setInstalled(rest);
  await saveManifest();
}

// ---------- hook ----------

export function useOfflinePacks() {
  const installedPacks = useSyncExternalStore(subscribe, () => installed);
  const downloadProgress = useSyncExternalStore(subscribe, () => progress);
  const isReady = useSyncExternalStore(subscribe, () => ready);

  useEffect(() => {
    ensureLoaded().catch(() => {});
  }, []);

  return {
    installed: installedPacks,
    progress: downloadProgress,
    ready: isReady,
    download: downloadPack,
    cancel: cancelDownload,
    remove: removePack,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${Math.round(bytes / (1024 * 1024))} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}