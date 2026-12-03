// Paper sizes in millimetres (portrait) and the three layouts.
// The social layout is a picture, not paper: 1200 x 1500 pixels.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

export const SOCIAL = { w: 1200, h: 1500 };

export const LAYOUTS = {
  onepager: { label: 'One-pager', pages: 1, note: 'One page, A4 or US Letter.' },
  'leave-behind': { label: 'Leave-behind', pages: 2, note: 'Two sides: story on the front, details and contact on the back.' },
  social: { label: 'Social image', pages: 1, note: 'A 1200 x 1500 picture for feeds and chat.' },
};
export const LAYOUT_IDS = Object.keys(LAYOUTS);
export const DEFAULT_LAYOUT = 'onepager';

/** Lowest text scale before the page counts as too full. 0.8 keeps body text at 8 pt on paper. */
export const MIN_SCALE = 0.8;
