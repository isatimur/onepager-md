// Shared test data: a small valid document and the example files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const exDir = path.join(root, 'examples');
export const exampleFiles = fs.readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
export const loadExample = (f) => JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8'));

/** A small valid document. Spread it and change one field per test. */
export const base = () => ({
  name: 'Tidewell',
  headline: 'Coffee, roasted the week you drink it.',
  solution: 'We roast in small batches and post them the same day.',
  features: [
    { title: 'Small batches', text: 'Twenty kilos at a time.' },
    { title: 'Posted the same day', text: 'Roasted in the morning, in the post by noon.', icon: 'truck' },
    { title: 'Cancel any time', text: 'No contract and no minimum.', icon: 'check' },
  ],
  cta: { label: 'Order a bag', url: 'https://tidewell.example/order' },
});
