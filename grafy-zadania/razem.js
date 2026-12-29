// Składa 8 rozdziałów zadań do grafy.html i sprawdza każdy przykład programem f.
//   node grafy-zadania/razem.js   wypisuje liczby zadań i niezgodne przykłady
const S = require('./zadania.js'), W = require('./tresci-wlasne.js'), O = require('./tresci-obce.js'), { RODZAJ, zRysunku } = require('./rysunki.js');
const ID = ['', 'intro', 'rodzaje', 'slowniczek', 'zapisywanie', 'dfs', 'zadania'];
const slug = (s) => s.replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const zle = []; let ile = 0;
const wg = (z) => z.map((x, i) => [x, i]).sort((a, b) => a[0].l - b[0].l || a[1] - b[1]).map(([x]) => x);

const R = [...S.map((r) => ({ nr: r.nr, id: ID[r.nr], t: r.t, z: r.z })), require('./plansza.js'), require('./drzewo.js')].map((r) => ({ nr: r.nr, id: r.id, t: r.t, z: wg(r.z).map((z, i) => {
  const o = { n: r.nr + '.' + (i + 1), t: z.t, l: z.l, typ: z.typ };
  if (z.typ === 'kartka') return { ...o, s: [z.s], lista: z.lista, odp: z.idea.replace(/^Odpowiedzi: /, '') };
  const x = z.ex ? z : (z.typ === 'own' ? W : O)[z.t]; if (!x) { zle.push('brak treści: ' + z.t); return o; }
  const f = x.f || z.f, t = x.t || z.t;
  for (const [a, b] of x.ex) { ile++; const w = f(a).replace(/\s+$/, ''); if (w !== b) zle.push(`${o.n} ${t}\n  wejście ${JSON.stringify(a)}\n  zapisane ${JSON.stringify(b)}\n  program  ${JSON.stringify(w)}`); }
  return { ...o, t, sp: z.typ === 'own' ? 'gr-' + slug(t) : z.typ === 'plat' ? z.url.split('#')[1] : undefined, zr: z.zr, url: z.url, uw: z.uw, s: x.s, we: x.we, wy: x.wy, ex: x.ex, rys: RODZAJ[z.t] && zRysunku(RODZAJ[z.t], x.ex[0][0]), f }; }) }));
if (zle.length) throw new Error('grafy-zadania: niezgodne przykłady\n' + zle.join('\n'));
const tyt = new Set([...S.flatMap((r) => r.z), ...R.flatMap((r) => r.z)].map((z) => z.t)); for (const t in RODZAJ) if (!tyt.has(t)) throw new Error('rysunki.js: nie ma zadania ' + t);
module.exports = R;
if (require.main === module) console.log(R.map((r) => `${r.t}: ${r.z.length}`).join(', '), '| przykłady zgodne z programami:', ile, '| do sprawdzarki:', R.flatMap((r) => r.z).filter((z) => z.typ === 'own').length);
