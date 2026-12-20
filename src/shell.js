import { initTheme } from './components/theme.js';
import { initNavigation } from './components/header/nav.js';
import { initConsentAndAds } from './components/ads.js';

/** Shared page shell: theme toggle, navigation, and optional ads/consent. */
export function initShell() {
  initTheme();
  initNavigation();
  initConsentAndAds();
}
