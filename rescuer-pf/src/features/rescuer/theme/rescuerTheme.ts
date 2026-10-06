import type { PriorityLevel, RequestStatus } from '../types';

// Brand tokens copied from the existing RESQ_COLORS in the victim tab layout
// (that object isn't exported, so it's mirrored here rather than editing that file).
// If you later export RESQ_COLORS from a shared file, import it here instead.
export const colors = {
  navy: '#17233C',
  teal: '#12A88A',
  tealTint: '#E3F6F2',
  background: '#F6F8F8',
  surface: '#FFFFFF',
  inactive: '#8A93A6',
  border: '#E5E8EC',
  text: '#17233C',
  textMuted: '#667085',
  neutralTint: '#EEF1F4',
  danger: '#D92D20', // reserved for critical emergencies only
};

export const priority: Record<PriorityLevel, { label: string; color: string; tint: string; rank: number }> = {
  critical: { label: 'Critical', color: '#D92D20', tint: '#FDECEA', rank: 0 },
  high: { label: 'High', color: '#E8590C', tint: '#FFF0E5', rank: 1 },
  medium: { label: 'Medium', color: '#B7791F', tint: '#FFF6D6', rank: 2 },
  low: { label: 'Low', color: '#4A6FA5', tint: '#E8EEF7', rank: 3 },
};

export const status: Record<RequestStatus, { label: string; color: string; tint: string; icon: string }> = {
  pending: { label: 'Pending', color: '#B42318', tint: '#FDECEA', icon: 'time-outline' },
  assigned: { label: 'Assigned', color: colors.navy, tint: '#E6E9F0', icon: 'person-outline' },
  en_route: { label: 'En Route', color: '#B7791F', tint: '#FFF6D6', icon: 'navigate-outline' },
  resolved: { label: 'Resolved', color: '#0B7F68', tint: colors.tealTint, icon: 'checkmark-circle-outline' },
};

// Same 4-pt rhythm as Spacing in constants/theme.ts (4/8/16/24/32), plus a 12 step.
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 14, lg: 22, pill: 999 };

export const typography = {
  h1: { fontSize: 24, fontWeight: '800' as const },
  h2: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 14, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  label: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.6 },
};

export const shadow = {
  card: {
    shadowColor: '#17233C',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
};
