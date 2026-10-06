// Tiny in-memory store shared by Home and Request. No new dependencies, no backend.
import { useSyncExternalStore } from 'react';

export type ActiveRequest = {
  id: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  need: string;
  sentAt: number;
};

let current: ActiveRequest | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const setActiveRequest = (r: ActiveRequest | null) => {
  current = r;
  emit();
};

export const useActiveRequest = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => current,
  );

export const timeAgo = (t: number) => {
  const m = Math.floor((Date.now() - t) / 60000);
  return m < 1 ? 'Just now' : `${m} min ago`;
};