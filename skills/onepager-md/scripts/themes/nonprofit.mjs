// Nonprofit warm: Young Serif and Hanken Grotesk, forest green and sunflower, soft round shapes.
import { scope } from './scope.mjs';

const id = 'nonprofit';

export default {
  id,
  label: 'Nonprofit warm',
  mood: 'Forest green and sunflower, a friendly serif, soft round shapes. Human and hopeful.',
  fonts: ['Young+Serif', 'Hanken+Grotesk:wght@400;500;600;700'],
  qr: { dark: '#1b4d3a', light: '#ffffff' },
  css: scope(
    id,
    `
&{--bg:#fffefa;--ink:#1c2a23;--muted:#4f5f56;--acc:#1b4d3a;--sun:#f5b73c;--leaf:#e6f0e3;--sunpale:#fdf0cf;--line:#d6e3d3;
  --fh:"Young Serif",Georgia,"Times New Roman",serif;--fb:"Hanken Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;--h1:3em;--h1lh:1.08;--subs:1.18em}
&::before{content:"";position:absolute;z-index:0;width:19em;height:19em;border-radius:50%;background:var(--sun);inset-inline-end:-6.5em;top:-7em;opacity:.95}
&::after{content:"";position:absolute;z-index:0;width:9em;height:9em;border-radius:50%;background:var(--leaf);inset-inline-end:7em;top:2.2em}
& .top,& .body,& .cta{position:relative;z-index:1}
& .hd{padding:1.8em var(--px) 0}
& .mono{background:var(--acc);color:#fff;border-radius:50%;font-family:var(--fh)}
& .logo{background:#fff;border-radius:.6em;padding:.2em .35em}
& .nm{font-family:var(--fh);font-size:1.15em;color:var(--acc);font-weight:400}
& .hero{padding:2.3em var(--px) .4em}
& .hero h1{font-family:var(--fh);font-weight:400;color:var(--acc);max-width:13em;letter-spacing:-.01em}
& .hero .sub{color:var(--muted);margin-top:1em;max-width:30em}
& .lab{color:var(--acc);letter-spacing:.1em}
& .story>div{background:var(--leaf);border-radius:1.2em;padding:1.1em 1.3em 1.2em}
& .story .problem{background:var(--sunpale)}
& .story p{color:#24342b}
& .f{padding:0}
& .ic{background:var(--acc);color:#fff;border-radius:50%}
& .num{font-family:var(--fh);font-weight:400;font-size:1em}
& .f h3{font-family:var(--fh);font-weight:400;font-size:1.12em;color:var(--acc)}
& .f p{color:var(--muted)}
& .pf{background:var(--acc);color:#fff;border-radius:1.4em;padding:1.2em 1.5em;align-items:center}
& .p-stat b{font-family:var(--fh);font-weight:400;color:var(--sun)}
& .p-stat span{color:#dcebe3}
& .p-quote cite{color:#dcebe3}
& .p-fact{font-weight:600;display:flex;gap:.6em;align-items:flex-start}
& .p-fact::before{content:"";flex:none;width:.8em;height:.8em;margin-top:.22em;border-radius:50%;background:var(--sun)}
& .tier{background:var(--leaf);border-radius:1.2em}
& .tier.featured{background:var(--sun)}
& .tn{font-family:var(--fh);font-weight:400}
& .tp{font-family:var(--fh);font-weight:400;color:var(--acc)}
& .tnote{color:var(--muted)}
& .cta{background:var(--acc);color:#fff;border-radius:1.6em 1.6em 0 0;margin-top:0;padding-top:1.4em}
& .btn{background:var(--sun);color:#1c2a23;border-radius:99em;padding:.7em 1.35em}
& .url{color:#dcebe3}
& .contact{color:#eef5f0}
& .contact .lab{color:var(--sun)}
& .qr{background:#fff;border-radius:.7em;overflow:hidden}
& .qr svg{display:block;width:100%;height:100%}
`,
  ),
};
