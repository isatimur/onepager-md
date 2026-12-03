// Consultancy editorial: Newsreader serif at large size, Instrument Sans labels, double rules, oxblood.
import { scope } from './scope.mjs';

const id = 'editorial';

export default {
  id,
  label: 'Consultancy editorial',
  mood: 'A magazine page: big serif, hairline rules, one oxblood accent. Quiet and expensive.',
  fonts: ['Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500', 'Instrument+Sans:wght@400;500;600;700'],
  qr: { dark: '#111111', light: '#ffffff' },
  css: scope(
    id,
    `
&{--bg:#fff;--ink:#14110f;--muted:#5d5852;--acc:#8a1f2e;--line:#d9d4cc;
  --fh:"Newsreader","Iowan Old Style",Georgia,serif;--fb:"Newsreader","Iowan Old Style",Georgia,serif;--fs:"Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--h1:3.5em;--h1lh:1;--subs:1.3em}
& .hd{padding:1.7em var(--px) .9em;margin-inline:var(--px);padding-inline:0;border-bottom:.2em double var(--ink)}
& .mono{font-family:var(--fh);font-weight:500;font-style:italic;font-size:1.2em;color:var(--acc);border:.1em solid var(--acc);border-radius:50%;width:2.3em;height:2.3em}
& .logo{height:2.3em}
& .nm{font-family:var(--fs);font-weight:600;font-size:.82em;text-transform:uppercase;letter-spacing:.2em}
& .hero{padding:2.2em var(--px) .3em}
& .hero h1{font-family:var(--fh);font-weight:500;letter-spacing:-.025em;max-width:13.5em}
& .hero .sub{font-style:italic;color:var(--muted);margin-top:.9em;max-width:26em}
& .lab{font-family:var(--fs);color:var(--acc);font-weight:600;letter-spacing:.2em;font-size:.68em;border-bottom:.08em solid var(--ink);padding-bottom:.6em;margin-bottom:.8em}
& .story{gap:0}
& .story>div{padding-inline:0 1.6em}
& .story>div+div{padding-inline:1.6em 0;border-inline-start:.07em solid var(--line)}
& .story.solo>div{padding:0}
& .story p{font-size:1.06em;line-height:1.5}
& .solution p::first-letter{font-size:3.1em;line-height:.82;float:inline-start;padding-inline-end:.1em;padding-top:.06em;color:var(--acc);font-weight:500}
&.layout-social .solution p::first-letter{font-size:inherit;line-height:inherit;float:none;padding:0;color:inherit}
& .fl{gap:0}
& .f{padding:.9em 1.2em 1.1em;border-top:.07em solid var(--ink)}
&.layout-onepager .fl:not(.n4) .f:not(:nth-child(3n+1)){border-inline-start:.07em solid var(--line)}
&.layout-onepager .fl:not(.n4) .f:nth-child(3n+1){padding-inline-start:0}
& .fl.n4 .f:nth-child(even),&.layout-leave-behind .fl .f:nth-child(even),&.layout-social .fl .f:nth-child(even){border-inline-start:.07em solid var(--line)}
& .fl.n4 .f:nth-child(odd),&.layout-leave-behind .fl .f:nth-child(odd),&.layout-social .fl .f:nth-child(odd){padding-inline-start:0}
& .ic{width:auto;height:auto;place-items:start;color:var(--acc);margin-bottom:.5em}
& .num{font-family:var(--fh);font-style:italic;font-weight:400;font-size:1.9em;line-height:1;color:var(--acc)}
& .ic-svg{width:1.6em;height:1.6em;stroke-width:1.3}
& .f h3{font-family:var(--fh);font-weight:600;font-size:1.18em}
& .f p{font-size:.92em;color:var(--muted)}
& .pf{border-block:.07em solid var(--ink);padding:1em 0;gap:2em}
& .p-stat b{font-family:var(--fh);font-weight:400;font-size:2.7em;color:var(--acc)}
& .p-stat span{font-family:var(--fs);text-transform:uppercase;letter-spacing:.1em;font-size:.68em;color:var(--muted)}
& .p-quote q{font-style:italic;font-size:1.25em;line-height:1.3}
& .p-quote cite{font-family:var(--fs);text-transform:uppercase;letter-spacing:.1em;font-size:.65em;color:var(--muted)}
& .p-fact{font-style:italic;font-weight:400;font-size:1.15em;border-inline-start:.15em solid var(--acc);padding-inline-start:.8em}
& .pricing .lab{margin-bottom:.4em}
& .tiers{gap:0}
& .tier{border-top:.07em solid var(--ink);padding:.8em 1.2em 1em}
& .tier:first-child{padding-inline-start:0}
& .tier+.tier{border-inline-start:.07em solid var(--line)}
& .tier.featured .tn{color:var(--acc)}
& .tn{font-family:var(--fs);text-transform:uppercase;letter-spacing:.14em;font-size:.7em;font-weight:600}
& .tp{font-family:var(--fh);font-weight:500;font-size:2.1em;letter-spacing:-.02em}
& .tnote{font-style:italic;color:var(--muted)}
& .tf{font-family:var(--fs);font-size:.76em}
& .cta{margin-inline:var(--px);padding-inline:0;border-top:.2em double var(--ink)}
& .btn{background:var(--ink);color:#fff;font-family:var(--fs);font-weight:600;font-size:.85em;text-transform:uppercase;letter-spacing:.14em;padding:.9em 1.4em}
& .url{font-family:var(--fs);color:var(--acc);font-weight:500;letter-spacing:.02em}
& .contact{font-family:var(--fs);font-size:.78em;color:var(--ink)}
& .contact .lab{border:0;padding:0;font-size:.85em}
& .qr{width:5.2em;height:5.2em}
& .qr svg{display:block;width:100%;height:100%}
`,
  ),
};
