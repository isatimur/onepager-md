// Built-in feature icons. Each one is a 24x24 outline drawn with one stroke,
// so a theme can colour it with `currentColor`. No external files, no fonts.

const P = (d) => `<path d="${d}"/>`;
const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;

export const ICONS = {
  bolt: P('M13 2 4 14h7l-1 8 9-12h-7z'),
  shield: P('M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z') + P('M9 12l2 2 4-4'),
  clock: C(12, 12, 9) + P('M12 7v5l3 2'),
  chart: P('M5 20v-6M12 20V4M19 20v-9'),
  chat: P('M4 5h16v11H9l-5 4z'),
  globe: C(12, 12, 9) + P('M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'),
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/>' + P('M8 11V8a4 4 0 018 0v3'),
  leaf: P('M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19c3-5 6-8 10-10'),
  users: C(9, 8, 3.5) + P('M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6') + C(17, 9, 2.5) + P('M17 14c3 0 4.5 2 4.5 5'),
  star: P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'),
  check: C(12, 12, 9) + P('M8 12.5l3 3 5-6'),
  cloud: P('M7 18a4.5 4.5 0 01-.5-9 6 6 0 0111.5 1.5A3.8 3.8 0 0117 18z'),
  cube: P('M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'),
  heart: P('M12 20S4 15 4 9.5A4.2 4.2 0 0112 7a4.2 4.2 0 018 2.5C20 15 12 20 12 20z'),
  target: C(12, 12, 9) + C(12, 12, 5) + C(12, 12, 1.2),
  coin: C(12, 12, 9) + P('M14.6 9.6c-.5-1-1.5-1.6-2.6-1.6-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2.1-.6-2.6-1.6M12 6v2M12 16v2'),
  truck:P('M2 6h11v11.5H2zM13 10h4l3.5 3.5v4H13') + C(7, 18, 1.8) + C(17, 18, 1.8),
};

export const ICON_IDS = Object.keys(ICONS);

/** Inline SVG for a known icon id. Returns '' for anything else. */
export function iconSvg(id) {
  const body = Object.hasOwn(ICONS, id) ? ICONS[id] : '';
  if (!body) return '';
  return `<svg class="ic-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
