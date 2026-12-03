// Theme helper: write rules with "&" for the sheet; it becomes ".theme-<id>".
// Every rule must start with "&", so a theme can never leak into another.

/** Replace each "&" with the theme's class and squeeze the whitespace. */
export function scope(id, css) {
  return css.replace(/&/g, `.theme-${id}`).replace(/\s*\n\s*/g, '\n').trim();
}
