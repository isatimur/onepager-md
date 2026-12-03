// Industrial: Barlow Condensed capitals, IBM Plex, a charcoal header with a hazard stripe, square corners.
import { scope } from './scope.mjs';

const id = 'industrial';

export default {
  id,
  label: 'Industrial',
  mood: 'Charcoal and safety yellow, condensed capitals, spec-sheet grid. Built to be trusted on a shop floor.',
  fonts: ['Barlow+Condensed:wght@600;700;800', 'IBM+Plex+Sans:wght@400;500;600', 'IBM+Plex+Mono:wght@500;600'],
  qr: { dark: '#14181b', light: '#ffffff' },
  css: scope(
    id,
    `
&{--bg:#eceeef;--ink:#14181b;--muted:#556068;--acc:#ffc20e;--line:#c4cacd;--card:#fff;
  --fh:"Barlow Condensed","Arial Narrow",system-ui,sans-serif;--fb:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--h1:3.9em;--h1lh:.94;--subs:1.1em}
& .top{background:var(--ink);color:#fff;position:relative;padding-bottom:0}
& .top::after{content:"";display:block;height:.9em;margin-top:1.7em;background:repeating-linear-gradient(-45deg,var(--acc) 0 .9em,var(--ink) .9em 1.8em)}
& .top.back-head::after{margin-top:1.3em}
& .hd{padding:1.6em var(--px) 0}
& .mono{background:var(--acc);color:var(--ink);font-family:var(--fh);font-weight:800;font-size:1.2em;border-radius:0}
& .nm{font-family:var(--fh);font-weight:700;font-size:1.45em;text-transform:uppercase;letter-spacing:.05em}
& .logo{background:#fff;padding:.25em .4em}
& .hero{padding:1.9em var(--px) 0}
& .hero h1{font-family:var(--fh);font-weight:800;text-transform:uppercase;letter-spacing:-.005em;max-width:12em}
& .hero .sub{color:#c9d0d4;margin-top:1em}
& .lab{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:600;letter-spacing:.12em;color:var(--ink);display:inline-block;align-self:flex-start;background:var(--acc);padding:.28em .6em;margin-bottom:.8em}
& .story>div{border-inline-start:.35em solid var(--ink);padding-inline-start:1em}
& .story p{color:#232a2f}
& .f{background:var(--card);border-top:.3em solid var(--ink);padding:.9em 1em 1.05em}
& .ic{background:var(--ink);color:var(--acc);border-radius:0}
& .num{font-family:var(--fh);font-weight:800;font-size:1.35em;color:var(--acc)}
& .f h3{font-family:var(--fh);font-weight:700;font-size:1.3em;text-transform:uppercase;letter-spacing:.02em;line-height:1.05}
& .f p{color:var(--muted)}
& .pf{border:.14em solid var(--ink);background:var(--card);padding:1em 1.2em}
& .p-stat b{font-family:var(--fh);font-weight:800;font-size:2.5em}
& .p-fact{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:.85em;text-transform:uppercase;letter-spacing:.04em;border-inline-start:.3em solid var(--acc);padding-inline-start:.8em}
& .p-quote q{font-weight:500}
& .tier{background:var(--card);border:.14em solid var(--ink)}
& .tier.featured{background:var(--acc)}
& .tn{font-family:var(--fh);font-size:1.35em;text-transform:uppercase;letter-spacing:.03em}
& .tp{font-family:var(--fh);font-weight:800;font-size:2.2em}
& .cta{background:var(--ink);color:#fff;padding-top:1.3em}
& .btn{background:var(--acc);color:var(--ink);font-family:var(--fh);font-weight:800;font-size:1.5em;text-transform:uppercase;letter-spacing:.04em;padding:.4em .9em}
& .url{font-family:"IBM Plex Mono",ui-monospace,monospace;color:#c9d0d4}
& .contact{color:#e5e9eb;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.8em}
& .contact .lab{margin-bottom:.5em}
& .qr{background:#fff;padding:.25em}
& .qr svg{display:block;width:100%;height:100%}
`,
  ),
};
