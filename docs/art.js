// Drawings down the right-hand edge. 70 units wide, 28 units to a line of writing.
const ink = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';

export const heron = () => `<g ${ink}>
  <path fill="#f3c95b" d="M26 14H52L64 58H14Z"/><path d="M14 58q6 7 12 0q6 7 13 0q6 7 13 0q6 7 12 0"/>
  <path fill="#f4f1e6" d="M30 62q-1 -1 0 9q2 11 14 13h8q4 -12 -1 -22"/>
  <path fill="#e58b3a" d="M31 68L2 78L34 80Z"/><circle cx="41" cy="71" r="1.6" fill="currentColor"/>
  <path stroke-width="15" d="M46 82C50 105 60 120 58 140C56 160 28 195 20 224C14 245 12 270 34 338"/>
  <path stroke="#c3d3da" stroke-width="10.5" d="M46 80C50 105 60 120 58 140C56 160 28 195 20 224C14 245 12 270 34 340"/>
  <path fill="#c3d3da" d="M26 338C16 362 18 398 38 408C50 414 60 412 66 418C66 380 58 338 42 332C36 330 30 332 26 338Z"/>
  <path d="M36 352q0 34 22 48M46 350q0 26 12 40M27 360q2 24 14 38"/>
  <path d="M34 408C32 450 40 490 34 530S38 600 32 652M46 412C50 450 42 490 48 530S44 600 50 652M31 520l6 -2M45 528l6 -2"/>
  <path fill="#a8733f" d="M14 654H64L68 668H10Z"/><path stroke-dasharray="1 5" d="M66 664q6 14 -8 20q-12 4 -8 14"/>
</g>`;

const wiggle = (a, b, k) => {
  const h = b - a, l = k % 2 ? 12 : 58, r = 70 - l;
  return `C35 ${a + h * .15} ${l} ${a + h * .08} ${l} ${a + h * .3}S${r} ${a + h * .5} ${r} ${a + h * .7}S35 ${b - h * .15} 35 ${b}`;
};
const house = (x, y, wall, roof, smoke) => `<path fill="${wall}" d="M${x - 20} ${y - 26}h40v26h-40Z"/><path fill="${roof}" d="M${x - 25} ${y - 25}L${x} ${y - 46}L${x + 25} ${y - 25}Z"/>
  <path fill="#6d4a35" d="M${x - 4} ${y}v-14h8v14"/><path fill="#ffe08a" d="M${x - 15} ${y - 20}h7v7h-7ZM${x + 8} ${y - 20}h7v7h-7Z"/>${smoke}`;
const tree = (x, y) => `<path d="M${x} ${y}v-8"/><path fill="#9dbb7d" d="M${x} ${y - 6}q-9 -2 -5 -9q5 -10 10 0q4 7 -5 9Z"/>`;

// pleats: [first line, line after] for each hidden strip. Bends stop 5 short of the creases so the outline stays hidden
export const road = pleats => {
  let d = 'M35 64V84', y = 84;
  pleats.filter(p => p[1] <= 25).forEach(([a, b], k) => { d += `V${a * 28 + 5}` + wiggle(a * 28 + 5, b * 28 - 5, k); y = b * 28; });
  d += 'V744';
  const trees = pleats.filter(p => p[1] <= 25).map(([a, b], k) => tree(k % 2 ? 60 : 9, a * 28 + 30)).join('');
  return `<g ${ink}><path stroke-width="13" d="${d}"/><path stroke="#d9cfba" stroke-width="9" d="${d}"/>
  ${house(35, 66, '#e9b7a4', '#a5523f', '<path d="M52 14q5 -5 0 -9"/>')}${house(35, 788, '#b9cfe0', '#466a86', '')}
  ${trees}<g transform="translate(35 490)"><path fill="#d6584b" d="M-9 -13h18q3 13 0 26h-18q-3 -13 0 -26Z"/><path fill="#dceaf0" d="M-6 3h12l-1 6h-10ZM-5 -9h10l1 4h-12Z"/></g></g>`;
};
