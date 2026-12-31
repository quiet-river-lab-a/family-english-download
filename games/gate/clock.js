// השעון שנבנה חלק אחר חלק. k: כמה חלקים כבר הגיעו, לפי הסדר ב-gate-story.js
'use strict';
const ClockArt = (k, fresh) => {
  const P = Math.PI, at = (r, a) => [150 + r * Math.sin(a), 150 - r * Math.cos(a)].map(x => x.toFixed(1)).join(' ');
  const gear = (cx, cy, r, n) => { let d = ''; for (let i = 0; i < n; i++) for (const [q, s] of [[-.28, .86], [-.18, 1], [.18, 1], [.28, .86]]) { const a = (i + q) * 2 * P / n; d += `${d ? 'L' : 'M'}${(cx + r * s * Math.cos(a)).toFixed(1)} ${(cy + r * s * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}Z" fill="url(#br)" stroke="#5d3b10" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r * .56}" fill="none" stroke="#5d3b10" stroke-width="${r * .14}" opacity=".45"/>${[0, 1, 2, 3].map(i => `<path d="M${cx} ${cy}L${(cx + r * .62 * Math.cos(i * P / 2)).toFixed(1)} ${(cy + r * .62 * Math.sin(i * P / 2)).toFixed(1)}" stroke="#7a5218" stroke-width="${r * .13}"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="${r * .16}" fill="#5d3b10"/>`; };
  const hand = (r, a, w) => `<g transform="rotate(${a} 150 150)"><path d="M150 ${150 + 22} L${150 - w} 150 L${150 - w * .5} ${150 - r * .72} L${150 - w * 1.3} ${150 - r * .78} L150 ${150 - r} L${150 + w * 1.3} ${150 - r * .78} L${150 + w * .5} ${150 - r * .72} L${150 + w} 150Z" fill="#1d2a44" stroke="#0c1424" stroke-width="1.5"/></g>`;
  const part = [
    () => `<path d="M46 316 Q46 296 62 290 L62 150 A88 88 0 0 1 238 150 L238 290 Q254 296 254 316Z" fill="url(#wd)" stroke="#2c1609" stroke-width="4"/><path d="M76 286 L76 150 A74 74 0 0 1 224 150 L224 286Z" fill="#1b0e06"/><path d="M116 72 Q150 22 184 72" fill="none" stroke="url(#br)" stroke-width="9" stroke-linecap="round"/>`,
    () => gear(136, 150, 50, 14), () => gear(196, 186, 27, 9), () => `<circle cx="150" cy="150" r="78" fill="none" stroke="url(#br)" stroke-width="13"/><circle cx="150" cy="150" r="85" fill="none" stroke="#5d3b10" stroke-width="2"/>`,
    () => `<circle cx="150" cy="150" r="72" fill="url(#fc)"/><circle cx="150" cy="150" r="58" fill="none" stroke="#c7a765" stroke-width="1.5"/>`,
    () => Array.from({ length: 12 }, (_, i) => `<path d="M${at(66, i * P / 6)} L${at(i % 3 ? 58 : 52, i * P / 6)}" stroke="#3a2410" stroke-width="${i % 3 ? 3 : 6}" stroke-linecap="round"/>`).join(''),
    () => '<circle cx="150" cy="150" r="7" fill="url(#br)" stroke="#5d3b10" stroke-width="2"/>', () => hand(40, 240, 5), () => hand(60, 0, 4),
    () => '<path d="M118 268 Q118 226 150 226 Q182 226 182 268 L190 278 L110 278Z" fill="url(#br)" stroke="#5d3b10" stroke-width="2.5"/><circle cx="150" cy="282" r="7" fill="#5d3b10"/>',
    () => '<circle cx="150" cy="150" r="76" fill="#dff2ff" opacity=".16"/><path d="M96 126 A60 60 0 0 1 142 92" stroke="#fff" stroke-width="9" opacity=".6" fill="none" stroke-linecap="round"/>',
    () => '<g transform="translate(262 250) rotate(18)"><circle r="17" fill="none" stroke="url(#br)" stroke-width="8"/><path d="M0 17 L0 62 M0 44 L15 44 M0 58 L15 58" stroke="url(#br)" stroke-width="8" stroke-linecap="round"/></g>'
  ];
  const one = i => `<g class="${i === fresh ? 'cnew' : ''}">${part[i]()}</g>`;
  return `<svg viewBox="30 10 260 320" aria-hidden="true"><defs><linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".45" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5a14"/></linearGradient><linearGradient id="wd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8c5128"/><stop offset=".5" stop-color="#6a3717"/><stop offset="1" stop-color="#43200c"/></linearGradient><radialGradient id="fc"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#ecd9a8"/></radialGradient></defs>${Array.from({ length: Math.min(k, 12) }, (_, i) => one(i)).join('')}</svg>`;
};
