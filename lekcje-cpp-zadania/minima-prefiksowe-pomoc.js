// Pomocniki do zadań z tematu „Minima i maksima prefiksowe” (roadmapa na finalistę OIJ, algorytmy/minima-maksima-prefiksowe.html).
const S = require('./sumy-prefiksowe-pomoc');

// pmax(a)[i] = największa z a[0..i], smax(a)[i] = największa z a[i..koniec]; tak samo minima. Numery od 0.
const przejdz = (a, f) => { const w = a.slice(); for (let i = 1; i < w.length; i++) w[i] = f(w[i - 1], w[i]); return w; };
const odKonca = (a, f) => { const w = a.slice(); for (let i = w.length - 2; i >= 0; i--) w[i] = f(w[i + 1], w[i]); return w; };
const pmax = (a) => przejdz(a, Math.max), pmin = (a) => przejdz(a, Math.min);
const smax = (a) => odKonca(a, Math.max), smin = (a) => odKonca(a, Math.min);
const maks = (a) => { let m = -Infinity; for (const x of a) if (x > m) m = x; return m; };
const mini = (a) => { let m = Infinity; for (const x of a) if (x < m) m = x; return m; };
const suma = (a) => { let s = 0; for (const x of a) s += x; return s; };

// ciąg z wolno rosnącym (albo malejącym) trendem — rekordy padają często, ale nie zawsze
const trend = (r, n, krok, szum, start = 0) => Array.from({ length: n }, (_, i) => start + Math.floor(i * krok) + r.int(0, szum));
// q pytań o jedną liczbę z [lo, hi]; pierwsze dwa to brzegi
const pytK = (r, q, lo, hi) => Array.from({ length: q }, (_, i) => (i === 0 ? lo : i === 1 ? hi : r.int(lo, hi))).join('\n');
const zPytK = (r, a, q, lo = 1, hi = a.length) => `${a.length} ${q}\n${S.lin(a)}\n${pytK(r, q, lo, hi)}`;
// „n q”, n liczb z [lo, hi], q liczb z [pl, ph] (domyślnie numery od 1 do n)
const sprawdzPytK = ({ maxN, maxQ, lo, hi, pl = 1, ph }) => S.sprawdz({ maxN, maxQ, lo, hi, k: 1, pyt: ([k], n) => k >= pl && k <= (ph === undefined ? n : ph) });
// dowolne liczby: dobre(tablica) → true / false
const liczby = (dobre) => (inp) => { const v = inp.trim().split(/\s+/).map(Number); return v.every(Number.isInteger) && dobre(v) ? null : 'dane'; };
const w = (v, lo, hi) => v.every((x) => x >= lo && x <= hi);

// wzorcówka: wczytaj n i a[1..n]
const A1 = S.H + `int main() {
    int n;
    cin >> n;
    vector<long long> a(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
`;
// wzorcówka: n, q, a[1..n]
const AQ = S.H + `int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> a[i];
`;
const KON = `    return 0;
}`;

module.exports = { ...S, pmax, pmin, smax, smin, maks, mini, suma, trend, pytK, zPytK, sprawdzPytK, liczby, w, A1, AQ, KON };
