import { robin, pam } from './letters.js';
import { heron, road } from './art.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

function parse(text) {
  const rows = text.replace(/'/g, '\u2019').split('\n').map(t => ({ text: t.replace(/^\|/, ''), hid: t[0] === '|' }));
  const strips = [];
  rows.forEach((r, i) => {
    const last = strips.at(-1);
    if (last && last.hid === r.hid) last.to = i + 1; else strips.push({ hid: r.hid, from: i, to: i + 1 });
  });
  return { rows, strips };
}

function letter(root, text, art, onfold) {
  const { rows, strips } = parse(text);
  const drawing = art(strips.filter(s => s.hid).map(s => [s.from, s.to]));
  const face = el('div', 'face');
  const said = el('p', 'sr'); said.setAttribute('aria-live', 'polite');
  // a window on the whole sheet, from line a to line b (halves allowed)
  const win = (a, b, cls = '') => {
    const w = el('div', 'win ' + cls); w.style.setProperty('--n', b - a); w.setAttribute('aria-hidden', 'true');
    rows.forEach((r, i) => {
      if (i + 1 <= a || i >= b || !r.text) return;
      const p = el('div', 'row'); p.append(Object.assign(document.createElement('span'), { textContent: r.text }));
      p.style.setProperty('--y', i - a); w.append(p);
    });
    const s = el('div', 'art', `<svg viewBox="0 0 70 ${rows.length * 28}">${drawing}</svg>`);
    s.style.setProperty('--y', -a); s.style.setProperty('--h', rows.length); w.append(s);
    return w;
  };
  const read = () => {
    said.textContent = rows.filter((r, i) => !strips.some(s => s.folded && i >= s.from && i < s.to)).map(r => r.text).join(' ');
  };
  for (const s of strips) {
    if (!s.hid) { face.append(win(s.from, s.to)); continue; }
    const mid = (s.from + s.to) / 2, box = el('div', 'pleat');
    box.style.setProperty('--n', s.to - s.from);
    const b = el('button', 'crease', '<svg viewBox="0 0 24 24"><path d="M6 3l6 6l6 -6M6 21l6 -6l6 6"/></svg>');
    b.type = 'button';
    const name = () => b.setAttribute('aria-label', `${s.folded ? 'Unfold' : 'Fold away'} lines ${s.from + 1} to ${s.to}`);
    name();
    box.append(win(s.from, mid, 'top'), win(mid, s.to, 'bottom'), b);
    let f = 1, raf;
    const set = v => { f = v; box.style.setProperty('--f', v); };
    const toggle = () => {
      s.folded = !s.folded; box.classList.toggle('folded', s.folded); name(); read();
      cancelAnimationFrame(raf);
      const goal = s.folded ? 0 : 1, from = f, t0 = performance.now(), ms = calm ? 0 : 650;
      const done = () => { set(goal); onfold(strips.filter(x => x.hid).every(x => x.folded)); };
      if (!ms) return done();
      const step = t => {
        const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k * k * (3 - 2 * k);
        if (k === 1) return done();
        set(from + (goal - from) * e); raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    box.addEventListener('click', toggle); set(1); face.append(box);
  }
  root.append(face, said); read();
}

const $ = id => document.getElementById(id);
let posted = false;
const post = $('post'), hint = $('hint');
letter($('robin'), robin, heron, all => {
  if (posted) return;
  post.hidden = !all; hint.style.visibility = all ? 'hidden' : '';
});
post.addEventListener('click', () => {
  posted = true; post.hidden = true; $('reply').hidden = false;
  $('reply').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  $('later').focus({ preventScroll: true });
});
letter($('pam'), pam, road, all => { if (all) $('end').hidden = false; });
if (location.search === '?print') { document.body.classList.add('print'); $('reply').hidden = false; }
document.fonts.ready.then(() => document.body.classList.add('ready'));
