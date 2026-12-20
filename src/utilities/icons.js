/**
 * Lightweight original SVG icon set. All icons inherit `currentColor` and
 * use a 24x24 viewBox so they stay crisp at any size and add no network cost.
 */
const ICONS = {
  'graduation-cap':
    '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12.2V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.8"/><path d="M22 10v5"/>',
  calculator:
    '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 7h7"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01M8.5 18.5h.01M12 18.5h.01M15.5 18.5h.01"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  quote:
    '<path d="M9.5 7.5C6.5 8.5 5 10.8 5 14v2.5h5V11H7.6c.2-1 .9-1.8 2.4-2.4l-.5-1.1Z"/><path d="M18.5 7.5c-3 1-4.5 3.3-4.5 6.5v2.5h5V11h-2.4c.2-1 .9-1.8 2.4-2.4l-.5-1.1Z"/>',
  text:
    '<path d="M4 6h16M4 10h16M4 14h11M4 18h8"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  'calendar-check':
    '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="m8.5 15 2.3 2.3 4.7-4.8"/>',
  search:
    '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
  'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
  'arrow-up': '<path d="M12 20V4M6 10l6-6 6 6"/>',
  'arrow-down': '<path d="M12 4v16M6 14l6 6 6-6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  lock:
    '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/>',
  shield:
    '<path d="M12 3 4.5 6v5.5c0 4.4 3 7.6 7.5 9.5 4.5-1.9 7.5-5.1 7.5-9.5V6L12 3Z"/><path d="m9 12 2.2 2.2L15.3 10"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
  moon:
    '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash:
    '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7"/><path d="M10 11v5M14 11v5"/>',
  save:
    '<path d="M5 3.5h11l3.5 3.5v13.5H5V3.5Z"/><path d="M8 3.5v6h8v-6M8 20.5v-7h8v7"/>',
  download:
    '<path d="M12 3.5v12M7.5 11l4.5 4.5 4.5-4.5M4 20.5h16"/>',
  upload:
    '<path d="M12 16.5v-12M7.5 9 12 4.5 16.5 9M4 20.5h16"/>',
  copy:
    '<rect x="8.5" y="8.5" width="11" height="12" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  print:
    '<path d="M7 8V3.5h10V8"/><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M7 14h10v6.5H7V14Z"/>',
  edit:
    '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 8.5 3 3"/>',
  clock:
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  'book-open':
    '<path d="M12 6.5C10.3 5.1 8 4.5 4.5 4.5v13c3.5 0 5.8.6 7.5 2 1.7-1.4 4-2 7.5-2v-13c-3.5 0-5.8.6-7.5 2Z"/><path d="M12 6.5v13"/>',
  sparkles:
    '<path d="m12 3 1.6 4.9L18.5 9.5l-4.9 1.6L12 16l-1.6-4.9L5.5 9.5l4.9-1.6L12 3Z"/><path d="m19 15 .7 2.1 2.1.7-2.1.7L19 20.6l-.7-2.1-2.1-.7 2.1-.7L19 15Z"/>',
  info:
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8h.01"/>',
  'alert-triangle':
    '<path d="M10.3 4.2 2.8 17.3a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 16.8h.01"/>',
  'alert-circle':
    '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5h.01"/>',
  'check-circle':
    '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8 5.2-5.5"/>',
  list:
    '<path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20"/><path d="M4.2 6.5h.01M4.2 12h.01M4.2 17.5h.01"/>',
  grid:
    '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  refresh:
    '<path d="M20 7v5h-5"/><path d="M18.2 16.5A8 8 0 1 1 19.8 9L20 12"/>',
  'rotate-ccw':
    '<path d="M4 5v5h5"/><path d="M4.6 10A8 8 0 1 1 6 17"/>',
  mail:
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  'external-link':
    '<path d="M13 5h6v6M19 5l-8.5 8.5"/><path d="M10 6.5H6.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V14"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c2.5 2.5 3.7 5.5 3.7 9s-1.2 6.5-3.7 9c-2.5-2.5-3.7-5.5-3.7-9S9.5 5.5 12 3Z"/>',
  'file-text':
    '<path d="M6 3.5h8l4.5 4.5v12.5H6V3.5Z"/><path d="M14 3.5V8h4.5M9 12h6M9 15.5h6M9 19h4"/>',
  clipboard:
    '<rect x="5" y="4.5" width="14" height="16.5" rx="2.2"/><path d="M9 4.5V3.2h6v1.3M9 10h6M9 14h6M9 17.5h3.5"/>',
  layers:
    '<path d="m12 3 9 4.7-9 4.7-9-4.7L12 3Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  timer:
    '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.7 1.6M9.5 2.5h5M12 2.5v3"/>',
  mic:
    '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"/>',
  chart:
    '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6M20 16V6"/>',
  users:
    '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.8M17.5 14.9c2 .7 3.5 2.6 3.5 5.1"/>',
  flag:
    '<path d="M5 21V4M5 4.5h11l-2 4 2 4H5"/>',
  zap:
    '<path d="M13 2.5 4.5 13H11l-1 8.5L18.5 11H12l1-8.5Z"/>',
  coffee:
    '<path d="M4 8h13v6.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M17 10h1.5a2.7 2.7 0 0 1 0 5.4H17M8 3.5v2M12 3.5v2"/>',
  'folder-open':
    '<path d="M3.5 6.5h6l2 2h9l-2 10.5h-15V6.5Z"/>',
  link:
    '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.8-2.8a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.8 2.8a4.5 4.5 0 0 0 6.4 6.4l1.3-1.2"/>',
  sliders:
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  award:
    '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.8 5 2.8-1.5-7"/>',
  'help-circle':
    '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1-1.3 2M12 16.8h.01"/>',
  play: '<path d="M7 4.5 19 12 7 19.5v-15Z"/>',
  'pen-line':
    '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M13.5 8.5l3 3M13 20h7"/>',
  filter:
    '<path d="M4 5h16l-6 7.2v5.3l-4 2v-7.3L4 5Z"/>',
  book:
    '<path d="M5 4.5h10.5a3.5 3.5 0 0 1 3.5 3.5v12H8.5A3.5 3.5 0 0 1 5 16.5v-12Z"/><path d="M5 16.5A3.5 3.5 0 0 1 8.5 13H19"/>',
};

export function icon(name, className = '') {
  const content = ICONS[name] || ICONS.info;
  const cls = className ? ` class="${className}"` : '';
  return `<svg${cls} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${content}</svg>`;
}

let logoSequence = 0;

/** Brand mark: graduation cap on a rounded blue-to-indigo tile with a teal spark. */
export function logoMark(className = '') {
  const cls = className ? ` ${className}` : '';
  logoSequence += 1;
  const gradientId = `sth-logo-grad-${logoSequence}`;
  return `<svg class="brand-mark${cls}" viewBox="0 0 44 44" width="40" height="40" role="img" aria-label="StudentTools Hub logo">
  <defs>
    <linearGradient id="${gradientId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2563EB"/>
      <stop offset="1" stop-color="#4F46E5"/>
    </linearGradient>
  </defs>
  <rect width="44" height="44" rx="13" fill="url(#${gradientId})"/>
  <path d="M22 12.5 9 18.8l13 6.3 13-6.3-13-6.3Z" fill="#fff"/>
  <path d="M14.5 22.2v5.4c0 2.3 3.4 4.1 7.5 4.1s7.5-1.8 7.5-4.1v-5.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M35 18.8v7.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="35.5" cy="10.5" r="4.2" fill="#2DD4BF"/>
  <path d="m35.5 8.2.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7.7-1.6Z" fill="#fff"/>
</svg>`;
}

export const ICON_NAMES = Object.keys(ICONS);
