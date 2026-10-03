import type { RequestCategory } from '../types';
import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const categories: Record<RequestCategory, { label: string; icon: IconName }> = {
  medical: { label: 'Medical Emergency', icon: 'medkit' },
  trapped: { label: 'Trapped / Collapsed', icon: 'alert-circle' },
  fire: { label: 'Fire', icon: 'flame' },
  flood: { label: 'Flood / Water Rescue', icon: 'water' },
  food_water: { label: 'Food & Water', icon: 'restaurant' },
  shelter: { label: 'Shelter Needed', icon: 'home' },
  missing: { label: 'Missing Person', icon: 'search' },
};
export const getCategory = (key: RequestCategory) => categories[key];
