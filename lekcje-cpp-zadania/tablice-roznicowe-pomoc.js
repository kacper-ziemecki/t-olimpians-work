// Pomocniki do zadań z tematu „Tablice różnicowe” (roadmapa na finalistę OIJ, algorytmy/tablice-roznicowe.html).
const S = require('./sumy-prefiksowe-pomoc');
const { lin, pre, prz } = S;

// Tablica a[0..n + 1] po operacjach [l, r, v] (numeracja od 1); start: wartości początkowe a[1..n].
function poOperacjach(n, ops, start) {
    const d = new Float64Array(n + 2);
    for (const [l, r, v] of ops) { d[l] += v; d[r + 1] -= v; }
    const a = new Float64Array(n + 2);
    for (let i = 1; i <= n; i++) a[i] = a[i - 1] + d[i];
    if (start) for (let i = 1; i <= n; i++) a[i] += start[i - 1];
    return a;
}
const wart = (a, n) => lin(a.slice(1, n + 1));

// q wierszy „l r” albo „l r v”; pierwsze trzy operacje to przypadki brzegowe: całość, sam początek, sam koniec
function operacje(r, n, q, lo, hi, dl = n) {
    return Array.from({ length: q }, (_, i) => {
        let [l, p] = i === 0 ? [1, n] : i === 1 ? [1, 1] : i === 2 ? [n, n] : prz(r, n);
        if (i > 2 && p - l + 1 > dl) p = l + r.int(0, dl - 1);
        if (lo === undefined) return `${l} ${p}`;
        const v = r.int(lo, hi);
        return `${l} ${p} ${v}`;
    }).join('\n');
}
// „n q”, potem operacje
const zOperacjami = (r, n, q, lo, hi, dl) => `${n} ${q}\n${operacje(r, n, q, lo, hi, dl)}`;

// Kontrola wejścia: nagłówek z k liczb (pierwsza n, druga q), opcjonalnie n liczb startowych, q operacji „l r [v]”,
// a potem to, co sprawdzi dalej(reszta, nagłówek) — domyślnie nic.
function sprawdz({ maxN, maxQ, lo, hi, k = 2, nagl, start, dalej }) {
    return (inp) => {
        const v = inp.trim().split(/\s+/).map(Number);
        const n = v[0], q = v[1], kr = lo === undefined ? 2 : 3;
        if (v.some((x) => !Number.isInteger(x))) return 'to nie liczba';
        if (!(n >= 1 && n <= maxN && q >= 1 && q <= maxQ)) return 'n albo q';
        if (nagl && !nagl(v.slice(0, k))) return 'nagłówek';
        let i = k;
        if (start) for (let j = 0; j < n; j++, i++) if (!(v[i] >= start[0] && v[i] <= start[1])) return `liczba ${v[i]}`;
        for (let j = 0; j < q; j++, i += kr) {
            const [l, p, x] = v.slice(i, i + kr);
            if (!(l >= 1 && l <= p && p <= n)) return `przedział ${l} ${p}`;
            if (kr === 3 && !(x >= lo && x <= hi)) return `wartość ${x}`;
        }
        const reszta = v.slice(i);
        if (dalej) return dalej(reszta, v.slice(0, k)) ? null : 'dane po operacjach';
        return reszta.length ? 'za dużo danych' : null;
    };
}
// Rozkłada wejście „nagłówek, [start], operacje, reszta” na części.
function czytaj(inp, { k = 2, start = false, v = true } = {}) {
    const t = inp.trim().split(/\s+/).map(Number);
    const n = t[0], q = t[1];
    let i = k;
    const a = start ? t.slice(i, i += n) : null;
    const ops = [];
    for (let j = 0; j < q; j++) { ops.push(v ? [t[i], t[i + 1], t[i + 2]] : [t[i], t[i + 1], 1]); i += v ? 3 : 2; }
    return { n, q, nagl: t.slice(0, k), a, ops, reszta: t.slice(i) };
}

// wzorcówka: wczytaj n i q oraz operacje „l r v” / „l r” do tablicy D
const DV = S.H + `int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> D(n + 2, 0);
    for (int i = 0; i < q; i++) {
        int l, r;
        long long v;
        cin >> l >> r >> v;
        D[l] += v;
        D[r + 1] -= v;
    }
`;
const D1 = S.H + `int main() {
    int n, q;
    cin >> n >> q;
    vector<int> D(n + 2, 0);
    for (int i = 0; i < q; i++) {
        int l, r;
        cin >> l >> r;
        D[l]++;
        D[r + 1]--;
    }
`;

module.exports = { ...S, poOperacjach, wart, operacje, zOperacjami, sprawdz, czytaj, DV, D1 };
