// Builds assets/css/dark.css from the light styles. Run after changing colours:
//   node tools/build-dark.js
const fs = require('fs');
const read = (p) => fs.readFileSync(p, 'utf8');
const inline = (p) => (read(p).match(/<style>[\s\S]*?<\/style>/g) || []).map((s) => s.slice(7, -8)).join('\n');
const css = ['assets/css/styles.css', 'assets/css/laundry.css', 'assets/css/forms-mobile.css'].map(read)
  .concat(inline('pages/settings.html'), inline('index.html')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const rgbToHsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min; if (!d) return [0, 0, l]; const s = d / (l > .5 ? 2 - max - min : max + min); const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const parse = (c) => {
  if (c === 'white') return [255, 255, 255, 1];
  if (c[0] === '#') { let h = c.slice(1); if (h.length < 6) h = [...h].map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  const n = c.match(/[\d.]+%?/g).map((x) => x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x)); return [n[0], n[1], n[2], n[3] ?? 1];
};
const out = (h, s, l, a) => a < 1 ? `hsla(${Math.round(h)},${Math.round(s * 100)}%,${Math.round(l * 100)}%,${+a.toFixed(2)})` : `hsl(${Math.round(h)},${Math.round(s * 100)}%,${Math.round(l * 100)}%)`;
const convert = (color, role) => {
  const [r, g, b, a] = parse(color);
  const [h, s, l] = rgbToHsl([r, g, b]);
  const tint = s > .5 && l < .975; // coloured wash, not a near-white surface
  if (role === 'bg') {
    if (l > .99) return out(220, .24, .13, a);                 // cards
    if (l > .8) {
      if (tint && !(h > 195 && h < 235 && l > .955)) return out(h, .42, .18, a);
      return l > .955 ? out(220, .28, .08, a) : out(220, .22, .19, a); // page, then raised greys
    }
    return color;
  }
  if (role === 'border') {
    if (l > .7) return out(s > .5 && l < .85 ? h : 220, s > .5 && l < .85 ? .4 : .18, Math.min(.3, .13 + (1 - l)), a);
    return color;
  }
  // text and icons
  if (l > .9) return color;
  if (s > .45 && l > .25) return out(h, Math.min(s, .85), Math.max(l, .68), a);
  if (l < .35) return out(215, .25, .92, a);
  if (l < .65) return out(215, .16, .68, a);
  return color;
};
const colorRe = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b(?!-)/g;
const roleOf = (prop) => /^background(-color|-image)?$/.test(prop) ? 'bg' : /^(border|outline)/.test(prop) ? 'border' : /^(color|fill|stroke|caret-color|-webkit-text-fill-color)$/.test(prop) ? 'text' : null;
const prefix = (selector) => selector.split(/,(?![^(]*\))/).map((x) => x.trim()).map((x) => x === 'html' || x === ':root' ? 'html[data-theme=dark]' : x.startsWith('html') ? x.replace(/^html/, 'html[data-theme=dark]') : `html[data-theme=dark] ${x}`).join(',');
const walk = (text) => {
  let result = '', i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i); if (open < 0) break;
    const selector = text.slice(i, open).trim();
    let depth = 1, j = open + 1; while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
    const body = text.slice(open + 1, j - 1); i = j;
    if (selector.startsWith('@media print')) continue;
    if (selector.startsWith('@media') || selector.startsWith('@supports')) { const inner = walk(body); if (inner) result += `${selector}{\n${inner}}\n`; continue; }
    if (selector.startsWith('@')) continue;
    const declarations = body.split(';').map((d) => {
      const colon = d.indexOf(':'); if (colon < 0) return null;
      const prop = d.slice(0, colon).trim(); let value = d.slice(colon + 1).trim(); const role = roleOf(prop);
      if (!role || /radius|collapse|spacing/.test(prop)) return null;
      if (role === 'bg') value = value.replace(/var\(--color-navy\)/g, 'hsl(216,52%,26%)');
      const next = value.replace(colorRe, (c) => convert(c, role));
      return next === d.slice(colon + 1).trim() ? null : `${prop}:${next}`;
    }).filter(Boolean);
    if (declarations.length) result += `${prefix(selector)}{${declarations.join(';')}}\n`;
  }
  return result;
};

// Colours written into style="" attributes by the pages and scripts.
const attr = (values, rule) => values.map((v) => `html[data-theme=dark] [style*="${v}"]`).join(',') + `{${rule}}\n`;
// Scripts that set styles leave colours in the attribute as rgb(), so match that form too.
const rgb = (c) => { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1); return 'rgb(' + [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')'; };
const both = (prop, color) => [`${prop}:${color}`, `${prop}: ${color}`, `${prop}: ${rgb(color)}`];
const extra = attr(['#f8fafc', '#fff', '#f1f5f9'].flatMap((c) => both('background', c)), 'background:#111b2d !important')
  + attr(['#e0f2fe', '#eff6ff'].flatMap((c) => both('background', c)), 'background:#14304d !important')
  + attr(both('background', '#fef2f2'), 'background:#3a1a1f !important')
  + attr(['#1d4ed8', '#1e40af', '#0369a1'].flatMap((c) => both('color', c)), 'color:#7fb2ff !important');
// The switch keeps its white knob and blue "on" colour.
const switchCss = 'html[data-theme=dark] .set-row .set-switch::after{background:#fff}\nhtml[data-theme=dark] .set-row .set-switch:checked{background:#155eef}\n';
fs.writeFileSync('assets/css/dark.css', '/* Generated by tools/build-dark.js. Do not edit by hand. */\nhtml[data-theme=dark]{color-scheme:dark}\n' + walk(css) + extra + switchCss);
