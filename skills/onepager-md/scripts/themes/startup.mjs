// Startup bold: Bricolage Grotesque headline, DM Sans text, black and acid lime, hard offset shadows.
import { scope } from './scope.mjs';

const id = 'startup';

export default {
  id,
  label: 'Startup bold',
  mood: 'Black, white and acid lime. A huge headline and hard shadows. Made to be screenshotted.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800', 'DM+Sans:wght@400;500;700'],
  qr: { dark: '#0c0c10', light: '#ffffff' },
  css: scope(
    id,
    `
&{--bg:#fff;--ink:#0c0c10;--muted:#4b4b55;--acc:#c8ff3d;--line:#0c0c10;
  --fh:"Bricolage Grotesque","Arial Black",system-ui,sans-serif;--fb:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--h1:4.2em;--h1lh:.93;--subs:1.12em}
& .top{background:var(--ink);color:#fff;position:relative;overflow:hidden;padding-bottom:2.2em}
& .top::before{content:"";position:absolute;width:15em;height:15em;border-radius:50%;background:var(--acc);inset-inline-end:-4.5em;top:-5.5em}
& .top::after{content:"";position:absolute;width:6em;height:6em;border-radius:50%;border:.45em solid var(--acc);inset-inline-end:7.5em;top:6em;opacity:.9}
& .hd,& .hero{position:relative;z-index:1}
& .hd{padding:1.7em var(--px) 0}
& .mono{background:var(--acc);color:var(--ink);font-family:var(--fh);font-weight:800;border-radius:.6em;font-size:1.05em}
& .logo{background:#fff;border-radius:.5em;padding:.2em .4em}
& .nm{font-family:var(--fh);font-weight:800;font-size:1.25em;letter-spacing:-.02em}
& .top.back-head{padding-bottom:1.4em}
& .hero{padding:2.4em var(--px) 0}
& .hero h1{font-family:var(--fh);font-weight:800;letter-spacing:-.03em;word-spacing:.08em;max-width:11em}
& .hero .sub{color:#c8c8d2;margin-top:1.1em;max-width:28em}
& .lab{font-family:var(--fh);font-weight:800;letter-spacing:.06em;display:inline-block;align-self:flex-start;background:var(--acc);color:var(--ink);padding:.3em .7em;border-radius:99em;margin-bottom:.8em;font-size:.72em}
& .story p{font-size:1.05em;font-weight:500}
& .f{background:#fff;border:.13em solid var(--ink);border-radius:.9em;padding:.95em 1em 1.05em;box-shadow:.32em .32em 0 var(--ink)}
& .f:nth-child(even){background:var(--acc)}
& .ic{background:var(--ink);color:var(--acc);border-radius:.6em}
& .num{font-family:var(--fh);font-weight:800;font-size:1em}
& .f h3{font-family:var(--fh);font-weight:800;font-size:1.18em;letter-spacing:-.02em}
& .f p{color:#25252d;font-weight:500}
& .fl{gap:1.4em 1.5em}
& .pf{gap:1.4em}
& .p-stat b{font-family:var(--fh);font-weight:800;font-size:2.6em;letter-spacing:-.04em;background:linear-gradient(transparent 62%,var(--acc) 62%);display:inline-block}
& .p-stat span{font-weight:700}
& .p-quote q{font-family:var(--fh);font-weight:700;font-size:1.15em;letter-spacing:-.02em}
& .p-fact{font-family:var(--fh);font-weight:700;font-size:1.05em;border:.13em solid var(--ink);border-radius:99em;padding:.45em 1em;text-align:center}
& .tier{background:#fff;border:.13em solid var(--ink);border-radius:.9em;box-shadow:.3em .3em 0 var(--ink)}
& .tier.featured{background:var(--acc)}
& .tn{font-family:var(--fh);font-weight:800}
& .tp{font-family:var(--fh);font-weight:800;letter-spacing:-.04em;font-size:2em}
& .cta{background:var(--acc);color:var(--ink);border-top:.13em solid var(--ink)}
& .btn{background:var(--ink);color:#fff;font-family:var(--fh);font-weight:800;font-size:1.3em;border-radius:99em;padding:.55em 1.2em}
& .url{font-weight:700}
& .contact{font-weight:500;color:var(--ink)}
& .qr{background:#fff;border:.13em solid var(--ink);border-radius:.6em;overflow:hidden}
& .qr svg{display:block;width:100%;height:100%}
`,
  ),
};
