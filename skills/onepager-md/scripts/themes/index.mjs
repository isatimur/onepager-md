// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import saas from './saas.mjs';
import industrial from './industrial.mjs';
import nonprofit from './nonprofit.mjs';
import editorial from './editorial.mjs';
import startup from './startup.mjs';

export const THEMES = Object.fromEntries([saas, industrial, nonprofit, editorial, startup].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'saas';
