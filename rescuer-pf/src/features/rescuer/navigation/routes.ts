import type { Href } from 'expo-router';
import type { RequestFilter } from '../types';

const href = (h: unknown) => h as Href;

export const rescuerRoutes = {
  home: href('/home'),
  map: href('/map'),
  requests: (filter?: RequestFilter) =>
    href({ pathname: '/request', params: filter ? { filter } : {} }),
  requestDetail: (id: string) => href({ pathname: '/request-detail', params: { id } }),
};