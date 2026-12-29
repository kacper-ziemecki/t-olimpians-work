// Wspólne funkcje programów, które liczą wyniki przykładów i testów.
const L = (s) => s.trim().split('\n').map((w) => w.trim().split(/\s+/).map((x) => (/^-?\d+$/.test(x) ? +x : x)));
const G = (n) => Array.from({ length: n + 1 }, () => []);
const up = (a) => a.slice().sort((x, y) => x - y);
function und(rows, n) { const g = G(n); for (const [a, b] of rows) { g[a].push(b); g[b].push(a); } return g.map(up); }
function dir(rows, n) { const g = G(n); for (const [a, b] of rows) g[a].push(b); return g.map(up); }
function reach(g, s) { const v = new Set([s]), st = [s]; while (st.length) for (const x of g[st.pop()]) if (!v.has(x)) { v.add(x); st.push(x); } return v; }
function comps(g) { const n = g.length - 1, id = Array(n + 1).fill(0), sz = [0]; for (let i = 1; i <= n; i++) if (!id[i]) { const r = reach(g, i); sz.push(r.size); for (const x of r) id[x] = sz.length - 1; } return { id, sz }; }
const D4 = [[-1, 0], [0, 1], [1, 0], [0, -1]], D8 = [...D4, [-1, -1], [-1, 1], [1, -1], [1, 1]];
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
function zalej(B, i, j, ok, D, v) { const st = [[i, j]], out = []; v.add(i + ',' + j); while (st.length) { const [a, b] = st.pop(); out.push([a, b]); for (const [y, x] of D) { const p = a + y, q = b + x, k = p + ',' + q; if (B[p] && B[p][q] !== undefined && ok(B[p][q]) && !v.has(k)) { v.add(k); st.push([p, q]); } } } return out; }
function grupy(B, ok, D) { const v = new Set(), o = []; B.forEach((w, i) => [...w].forEach((c, j) => { if (ok(c) && !v.has(i + ',' + j)) o.push(zalej(B, i, j, ok, D, v).length); })); return o; }
const T = (b) => (b ? 'TAK' : 'NIE');
const plansza = (s) => s.trim().split('\n').slice(1).map((x) => x.trim());
const YN = (x, t = 'Yes', n = 'No') => `Jedno słowo: \`${t}\`, jeśli ${x}, albo \`${n}\` w przeciwnym razie.`;
const arg = (s) => Object.fromEntries(s.split('\n').map((w) => { const [k, v] = w.split(' = '); return [k, JSON.parse(v)]; }));
module.exports = { L, G, up, und, dir, reach, comps, D4, D8, KN, zalej, grupy, T, plansza, YN, arg };
