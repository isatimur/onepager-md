// SaaS clean: Geist, a cool white page, one green accent, rounded cards, a soft glow at the top.
import { scope } from './scope.mjs';

const id = 'saas';

export default {
  id,
  label: 'SaaS clean',
  mood: 'Cool white, rounded cards, one green accent. Calm and trustworthy.',
  fonts: ['Geist:wght@400;500;600;700;800', 'Geist+Mono:wght@500;600'],
  qr: { dark: '#0b1220', light: '#ffffff' },
  css: scope(
    id,
    `
&{--bg:#fff;--ink:#0b1220;--muted:#566275;--acc:#0a8f6a;--tint:#e5f5ee;--line:#e2e8ee;--panel:#f3f6f7;
  --fh:"Geist",system-ui,-apple-system,"Segoe UI",sans-serif;--fb:"Geist",system-ui,-apple-system,"Segoe UI",sans-serif;--h1:3.05em;--h1lh:1.04}
&::before{content:"";position:absolute;inset:0 0 auto 0;height:52%;z-index:0;pointer-events:none;
  background:radial-gradient(60% 85% at 100% 0%,rgba(10,143,106,.16),transparent 70%),radial-gradient(50% 70% at 0% 0%,rgba(52,98,230,.09),transparent 70%)}
& .top,& .body,& .cta{position:relative;z-index:1}
& .hd{padding:1.8em var(--px) 0}
& .mono{background:var(--ink);color:#fff;border-radius:.72em;font-family:"Geist Mono",ui-monospace,monospace;font-size:.9em}
& .nm{font-weight:600;letter-spacing:-.01em}
& .hero{padding:2.3em var(--px) .5em}
& .hero h1{font-family:var(--fh);font-weight:700;letter-spacing:-.035em;max-width:15em}
& .hero .sub{color:var(--muted);margin-top:1em;max-width:31em}
& .lab{color:var(--acc);font-family:"Geist Mono",ui-monospace,monospace;font-weight:600;letter-spacing:.08em}
& .story>div{border-top:1px solid var(--line);padding-top:.9em}
& .story p{color:#27313f}
& .f{background:#fff;border:1px solid var(--line);border-radius:1em;padding:1em 1em 1.05em;box-shadow:0 1px 2px rgba(11,18,32,.05)}
& .ic{background:var(--tint);color:var(--acc);border-radius:.7em}
& .num{font-family:"Geist Mono",ui-monospace,monospace;font-size:.8em}
& .f h3{font-weight:650;letter-spacing:-.01em}
& .f p{color:var(--muted)}
& .pf{border-block:1px solid var(--line);padding:1em 0}
& .p-stat b{color:var(--acc);letter-spacing:-.03em}
& .p-stat span,& .p-quote cite{color:var(--muted)}
& .p-quote q{color:var(--ink);font-weight:500}
& .p-fact{display:flex;gap:.6em;align-items:flex-start}
& .p-fact::before{content:"";flex:none;width:.7em;height:.7em;margin-top:.3em;border-radius:50%;background:var(--acc)}
& .tier{border:1px solid var(--line);border-radius:1em;background:#fff}
& .tier.featured{background:var(--ink);color:#fff;border-color:var(--ink);box-shadow:0 10px 24px rgba(11,18,32,.18)}
& .tier.featured .tnote{color:#aeb9c8}
& .tnote{color:var(--muted)}
& .tp{letter-spacing:-.03em}
& .cta{background:var(--panel);border-top:1px solid var(--line)}
& .btn{background:var(--acc);color:#fff;border-radius:99em;padding:.65em 1.3em;box-shadow:0 6px 14px rgba(10,143,106,.28)}
& .url{font-family:"Geist Mono",ui-monospace,monospace;color:var(--muted)}
& .contact{color:#27313f}
& .qr{background:#fff;border:1px solid var(--line);border-radius:.7em;overflow:hidden}
& .qr svg{display:block;width:100%;height:100%}
`,
  ),
};
