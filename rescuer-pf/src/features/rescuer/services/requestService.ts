// Data access layer: screens only use these functions (via hooks/useRescuerData).
// To go live, replace the bodies with SQLite queries / API calls / BLE listeners and keep
// the returned types from ../types. No screen needs to change.
import { MOCK_CONNECTION, MOCK_LOCATION, MOCK_REQUESTS, MOCK_RESCUER } from './mockData';
import { priority } from '../theme/rescuerTheme';
import type { ConnectionInfo, LocationInfo, RequestStatus, RescueRequest, RescuerProfile } from '../types';

let requests: RescueRequest[] = [...MOCK_REQUESTS];
let rescuer: RescuerProfile = { ...MOCK_RESCUER };
let location: LocationInfo = { ...MOCK_LOCATION };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

export const getRequests = () => requests;
export const getRequestById = (id?: string) => requests.find((r) => r.id === id);
export const getRescuer = () => rescuer;
export const getConnection = (): ConnectionInfo => MOCK_CONNECTION;
export const getLocation = () => location;

export function updateRequestStatus(id: string, next: RequestStatus) {
  requests = requests.map((r) => (r.id === id ? { ...r, status: next } : r));
  emit();
}
export function setAvailability(available: boolean) { rescuer = { ...rescuer, available }; emit(); }
export function refreshLocation() { location = { ...location, updatedAt: new Date().toISOString() }; emit(); }

export const isActive = (r: RescueRequest) => r.status !== 'resolved';

// Critical first, then newest first
export const sortByUrgency = (list: RescueRequest[]) =>
  [...list].sort((a, b) =>
    priority[a.priority].rank - priority[b.priority].rank ||
    new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());

export function summarize(list: RescueRequest[]) {
  const active = list.filter(isActive);
  const count = (p: string) => active.filter((r) => r.priority === p).length;
  return { critical: count('critical'), high: count('high'), medium: count('medium'), total: active.length };
}
