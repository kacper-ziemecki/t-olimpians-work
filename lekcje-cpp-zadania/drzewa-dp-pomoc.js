// Pomocniki do zadań z lekcji „DP na drzewach” (algorytmy/dp-na-drzewach.html): losowanie i czytanie drzew.
const h = require('./lib');
const { H } = require('./sumy-prefiksowe-pomoc');

// Krawędzie drzewa o n wierzchołkach; ksztalt mówi, skąd wierzchołek i bierze ojca.
const KSZTALTY = {
    losowe: (r, i) => r.int(1, i - 1),
    sciezka: (r, i) => i - 1,
    gwiazda: () => 1,
    glebokie: (r, i) => r.int(Math.max(1, i - 4), i - 1),
    binarne: (r, i) => i >> 1,
    gasienica: (r, i) => (i % 2 ? Math.max(1, i - 2) : i - 1),
};
// miesz: przenumeruj wierzchołki (1 zostaje korzeniem), przestaw krawędzie i ich końce
function krawedzie(r, n, ksztalt = 'losowe', miesz = true) {
    let e = [];
    for (let i = 2; i <= n; i++) e.push([KSZTALTY[ksztalt](r, i), i]);
    if (miesz && n > 1) {
        const p = [0, 1, ...r.shuffle(Array.from({ length: n - 1 }, (_, i) => i + 2))];
        e = r.shuffle(e.map(([a, b]) => (r() < 0.5 ? [p[a], p[b]] : [p[b], p[a]])));
    }
    return e;
}
const zapis = (...cz) => cz.filter((x) => x !== '' && x != null && x.length !== 0).map((x) => (Array.isArray(x) ? (Array.isArray(x[0]) ? x.map((w) => w.join(' ')).join('\n') : x.join(' ')) : x)).join('\n');

// Graf z listy krawędzi [a, b, w?, nr]: sąsiedzi, ojcowie, waga do ojca i kolejność „ojciec przed dzieckiem”.
function drzewo(n, e, korzen = 1) {
    const g = Array.from({ length: n + 1 }, () => []);
    e.forEach(([a, b, w = 1], i) => { g[a].push([b, w, i]); g[b].push([a, w, i]); });
    const oj = new Int32Array(n + 1), wo = new Float64Array(n + 1), nrKr = new Int32Array(n + 1).fill(-1), gl = new Float64Array(n + 1), kol = [korzen];
    const byl = new Uint8Array(n + 1);
    byl[korzen] = 1;
    for (let i = 0; i < kol.length; i++) for (const [u, w, nr] of g[kol[i]]) if (!byl[u]) { byl[u] = 1; oj[u] = kol[i]; wo[u] = w; nrKr[u] = nr; gl[u] = gl[kol[i]] + 1; kol.push(u); }
    const dzieci = (v) => g[v].filter(([u]) => oj[u] === v && u !== korzen).map(([u]) => u);
    return { n, g, oj, wo, nrKr, gl, kol, dzieci, odDolu: kol.slice().reverse() };
}

// Czyta: nagłówek z k liczb (pierwsza to n), wart liczb w wierzchołkach (0 albo n), m krawędzi (domyślnie n − 1) z wagą lub bez.
function czytaj(inp, { k = 1, wart = false, waga = false, m = (n) => n - 1 } = {}) {
    const t = h.nums(inp);
    const n = t[0], nagl = t.slice(0, k);
    let i = k;
    const a = wart ? [0, ...t.slice(i, i += n)] : null;
    const e = [], szer = waga ? 3 : 2;
    for (let j = 0; j < m(n); j++, i += szer) e.push(t.slice(i, i + szer));
    return { n, nagl, a, e, reszta: t.slice(i) };
}
// Kontrola testów: zakresy, liczba danych i to, czy krawędzie tworzą spójny graf bez pętli i powtórzeń.
function sprawdz({ k = 1, maxN, minN = 1, wart, waga, m = (n) => n - 1, nagl }) {
    return (inp) => {
        if (h.nums(inp).some((x) => !Number.isInteger(x))) return 'to nie liczba';
        const d = czytaj(inp, { k, wart: !!wart, waga: !!waga, m });
        if (!(d.n >= minN && d.n <= maxN)) return 'n';
        if (d.reszta.length) return 'za dużo danych';
        if (nagl && !nagl(d.nagl)) return 'nagłówek';
        if (wart && d.a.slice(1).some((x) => !(x >= wart[0] && x <= wart[1]))) return 'wartość';
        const byly = new Set();
        for (const [a, b, w] of d.e) {
            if (!(a >= 1 && a <= d.n && b >= 1 && b <= d.n && a !== b)) return `krawędź ${a} ${b}`;
            if (waga && !(w >= waga[0] && w <= waga[1])) return `waga ${w}`;
            const kl = Math.min(a, b) + ' ' + Math.max(a, b);
            if (byly.has(kl)) return `krawędź ${kl} dwa razy`;
            byly.add(kl);
        }
        return drzewo(d.n, d.e).kol.length === d.n ? null : 'graf nie jest spójny';
    };
}

// Początek wzorcówek: listy sąsiedztwa w zmiennych globalnych
const G = H + `int n;
vector<int> g[20001];
`;
const WCZYTAJ = `    for (int i = 0; i < n - 1; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        g[b].push_back(a);
    }
`;
const GW = H + `int n;
vector<pair<int, long long>> g[20001];
`;
const WCZYTAJ_W = `    for (int i = 0; i < n - 1; i++) {
        int a, b;
        long long w;
        cin >> a >> b >> w;
        g[a].push_back({b, w});
        g[b].push_back({a, w});
    }
`;
const DRZEWO_WE = (co = 'dwie liczby a i b — numery połączonych wierzchołków') => `W każdym z następnych n − 1 wierszy ${co}.`;

module.exports = { ...h, H, G, GW, WCZYTAJ, WCZYTAJ_W, DRZEWO_WE, KSZTALTY, krawedzie, zapis, drzewo, czytaj, sprawdz };
