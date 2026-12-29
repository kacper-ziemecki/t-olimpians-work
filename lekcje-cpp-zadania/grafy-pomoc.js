// Zadania do grafy.html w sprawdzarce: treści i programy liczące wyniki są w grafy-zadania/, a testy i wzorcówki C++ w grafy-cwiczenia-1…4.js.
const ROZDZIALY = require('../grafy-zadania/razem.js');
const LV = ['', 'latwe', 'srednie', 'trudne'];
const bez = (x) => x.replace(/`([^`]+)`/g, '„$1”');

/* ─ losowe grafy, drzewa i plansze ─ */
// różne krawędzie (o.d = skierowane, o.w = największa waga, o.rw = wagi bez powtórzeń, o.gr = na ile osobnych części podzielić wierzchołki)
function kr(r, n, m, o = {}) {
  const S = new Set(), e = [], g = o.gr || 1, W = new Set();
  m = Math.min(m, o.d ? n * (n - 1) : n * (n - 1) / 2);
  for (let i = 0; e.length < m && i < 60 * m + 100; i++) {
    const a = r.int(1, n); let b = r.int(1, n);
    if (a === b || a % g !== b % g) continue;
    const k = o.d || a < b ? a * 1e5 + b : b * 1e5 + a;
    if (S.has(k)) continue;
    S.add(k); e.push([a, b]);
  }
  return o.w ? wagi(r, e, o.w, o.rw) : e;
}
function wagi(r, e, w, rozne) { const S = new Set(); return e.map((x) => { let v = r.int(1, w); while (rozne && S.has(v)) v = r.int(1, w); S.add(v); return [...x, v]; }); }
// rodzic każdego wierzchołka 2…n (numer mniejszy od dziecka): los, sc = ścieżka, gw = gwiazda, gl = głębokie, sz = szerokie
const rodz = (r, n, k = 'los') => Array.from({ length: n - 1 }, (_, i) => { const v = i + 2; return k === 'sc' ? v - 1 : k === 'gw' ? 1 : k === 'gl' ? r.int(Math.max(1, v - 3), v - 1) : k === 'sz' ? r.int(1, Math.min(v - 1, 40)) : r.int(1, v - 1); });
const perm = (r, n, stały1) => (stały1 ? [0, 1, ...r.shuffle(Array.from({ length: n - 1 }, (_, i) => i + 2))] : [0, ...r.shuffle(Array.from({ length: n }, (_, i) => i + 1))]);
// krawędzie drzewa z przemieszanymi numerami
function drz(r, n, k, w) { const p = perm(r, n), e = r.shuffle(rodz(r, n, k).map((x, i) => (r() < 0.5 ? [p[x], p[i + 2]] : [p[i + 2], p[x]]))); return w ? wagi(r, e, w) : e; }
// tablica rodziców z zerem w korzeniu, numery przemieszane
function tab(r, n, k) { const p = perm(r, n), t = Array(n).fill(0); rodz(r, n, k).forEach((x, i) => { t[p[i + 2] - 1] = p[x]; }); return t; }
const pl = (r, n, m, zn) => Array.from({ length: n }, () => Array.from({ length: m }, () => zn[Math.floor(r() * zn.length)]).join(''));
// wstawia litery w różne losowe pola planszy
function wstaw(r, B, lit) { const b = B.map((x) => [...x]), S = new Set(); for (const c of lit) { let i, j; do { i = r.int(0, b.length - 1); j = r.int(0, b[0].length - 1); } while (S.has(i + ',' + j)); S.add(i + ',' + j); b[i][j] = c; } return b.map((x) => x.join('')); }
const W = (...x) => x.flat().map((y) => (Array.isArray(y) ? y.join(' ') : y)).join('\n');
// testy grafowe: gl(n, m) daje pierwszy wiersz (i ewentualne następne), sp = lista [n, m, opcje]
const grafy = (r, sp, gl, o = {}) => sp.map(([n, m, x]) => { const e = kr(r, n, m, { ...o, ...x }); return W(gl(n, e.length), e); });
const plansze = (r, sp, zn, dod = '') => sp.map(([n, m, z]) => W(`${n} ${m}`, wstaw(r, pl(r, n, m, z || zn), dod)));
// typowe rozmiary
const M1 = [[2, 0], [2, 1], [6, 7], [9, 12], [40, 60], [1000, 700], [1000, 10000]];
const M5 = [[2, 0], [2, 1], [6, 7], [9, 12], [60, 80], [5000, 3500, { gr: 20 }], [5000, 10000]];
const DR = [[2], [3], [7], [9, 'gl'], [10, 'gw'], [50], [5000, 'sc'], [5000], [5000, 'sz']];

/* ─ wzorcówki C++ ─ */
const C = (main, glob = '') => `#include <bits/stdc++.h>\nusing namespace std;\ntypedef long long ll;\n${glob}\nint main() {\n${main}\nreturn 0;\n}\n`;
// listy sąsiedztwa (rosnąco) i DFS
const GR = `vector<vector<int>> g; vector<int> od;
void wcz(int n, int m, bool sk = false) { g.assign(n + 1, {}); od.assign(n + 1, 0); while (m--) { int a, b; cin >> a >> b; g[a].push_back(b); if (!sk) g[b].push_back(a); } for (auto& x : g) sort(x.begin(), x.end()); }
int dfs(int u, int nr = 1) { od[u] = nr; int ile = 1; for (int x : g[u]) if (!od[x]) ile += dfs(x, nr); return ile; }
void tn(bool x) { cout << (x ? "TAK" : "NIE") << '\\n'; }
`;
// plansza ze znaków: ruchy bokiem 0…3, po skosie 4…7
const PL = `int n, m; vector<string> B; vector<vector<int>> od;
const int DY[] = {-1, 0, 1, 0, -1, -1, 1, 1}, DX[] = {0, 1, 0, -1, -1, 1, -1, 1};
void wczB() { cin >> n >> m; B.assign(n, ""); for (auto& w : B) cin >> w; od.assign(n, vector<int>(m, 0)); }
bool jest(int i, int j) { return i >= 0 && i < n && j >= 0 && j < m; }
int zal(int i, int j, const string& zle, int nr = 1, int ile = 4) { if (!jest(i, j) || od[i][j] || zle.find(B[i][j]) != string::npos) return 0; od[i][j] = nr; int r = 1; for (int k = 0; k < ile; k++) r += zal(i + DY[k], j + DX[k], zle, nr, ile); return r; }
pair<int, int> gdzie(char c) { for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) if (B[i][j] == c) return {i, j}; return {-1, -1}; }
void tn(bool x) { cout << (x ? "TAK" : "NIE") << '\\n'; }
`;
// drzewo jako tablica szefów (0 = korzeń)
const DZ = `int n; vector<int> p; vector<vector<int>> dz;
void wczP() { p.assign(n + 1, 0); dz.assign(n + 1, {}); for (int i = 1; i <= n; i++) { cin >> p[i]; dz[p[i]].push_back(i); } }
void tn(bool x) { cout << (x ? "TAK" : "NIE") << '\\n'; }
`;

// T: { tytuł: { wsk, tests(r), cpp, solve? } } dla rozdziałów o podanych numerach
function zadania(nry, T) {
  const mam = new Set();
  const out = ROZDZIALY.filter((r) => nry.includes(r.nr)).flatMap((r) => r.z.filter((z) => z.typ === 'own').map((z) => {
    const x = T[z.t]; if (!x) throw new Error('grafy: brak testów do zadania ' + z.t);
    mam.add(z.t);
    return { id: z.sp, krok: r.nr, level: LV[z.l], title: z.t, short: '', tags: [], statement: z.s.map(bez), input_format: z.we.map(bez), output_format: z.wy.map(bez), constraints: [],
      examples: z.ex.map(([input, wy, note]) => ({ input, note: bez(note) })), hint: x.wsk, tests: x.tests, solve: x.solve || z.f, cpp: x.cpp };
  }));
  for (const t in T) if (!mam.has(t)) throw new Error('grafy: testy do nieznanego zadania ' + t);
  return out;
}
module.exports = { zadania, kr, wagi, rodz, perm, drz, tab, pl, wstaw, W, grafy, plansze, M1, M5, DR, C, GR, PL, DZ };
