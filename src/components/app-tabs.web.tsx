// Mirrors the fix applied to app-tabs.web.tsx: re-export the real tab
// component so web uses the same RESQ victim tab bar as native, instead of
// any stale/default Expo Router web layout.

export { default } from './app-tabs';