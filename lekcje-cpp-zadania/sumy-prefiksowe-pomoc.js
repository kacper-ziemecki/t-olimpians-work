// Pomocniki do zadań z tematu „Sumy prefiksowe” (roadmapa na finalistę OIJ, algorytmy/sumy-prefiksowe.html).
const { generuj, losGen, czytajGen, dobryGen, KOD_GEN } = require('./zlozonosc-pomoc');

const lin = (a) => Array.from(a).join(' ');
// P[0] = 0, P[i] = P[i − 1] + a[i − 1]
const pre = (a) => { const p = [0]; for (let i = 0; i < a.length; i++) p.push(p[i] + a[i]); return p; };
// losowy przedział 1 ≤ l ≤ r ≤ n
const prz = (r, n) => { const a = r.int(1, n), b = r.int(1, n); return [Math.min(a, b), Math.max(a, b)]; };
// q wierszy z przedziałami; pierwsze trzy to przypadki brzegowe: całość, sam początek, sam koniec
const pytania = (r, n, q) => Array.from({ length: q }, (_, i) => (i === 0 ? [1, n] : i === 1 ? [1, 1] : i === 2 ? [n, n] : prz(r, n)).join(' ')).join('\n');
// „n q”, liczby, pytania
const zPytaniami = (r, a, q) => `${a.length} ${q}\n${lin(a)}\n${pytania(r, a.length, q)}`;
const napisZPytaniami = (r, s, q) => `${s.length} ${q}\n${s}\n${pytania(r, s.length, q)}`;

// Kontrola wejścia „n q”, potem n liczb (albo jeden napis), potem q pytań po k liczb.
function sprawdz({ maxN, maxQ, lo, hi, k = 2, napis = false, pyt }) {
    return (inp) => {
        const t = inp.trim().split(/\s+/);
        const n = Number(t[0]), q = Number(t[1]);
        if (!(n >= 1 && n <= maxN && q >= 1 && q <= maxQ)) return 'n albo q';
        let i = 2;
        if (napis) { if (t[i].length !== n) return 'długość napisu'; i++; }
        else for (let j = 0; j < n; j++, i++) { const x = Number(t[i]); if (!(x >= lo && x <= hi)) return `liczba ${t[i]}`; }
        for (let j = 0; j < q; j++, i += k) {
            const v = t.slice(i, i + k).map(Number);
            if (v.length < k || (pyt ? !pyt(v, n) : !(v[0] >= 1 && v[0] <= v[1] && v[1] <= n))) return `pytanie ${v}`;
        }
        return i === t.length ? null : 'za dużo danych';
    };
}
// Kontrola wejścia: k liczb nagłówka (pierwsza to n), potem dokładnie n liczb z [lo, hi].
function sprawdzCiag({ maxN, lo, hi, k = 1, nagl }) {
    return (inp) => {
        const v = inp.trim().split(/\s+/).map(Number);
        const n = v[0];
        if (!(n >= 1 && n <= maxN) || v.length !== k + n) return 'n albo liczba danych';
        if (nagl && !nagl(v.slice(0, k))) return 'nagłówek';
        return v.slice(k).every((x) => x >= lo && x <= hi) ? null : 'liczba spoza zakresu';
    };
}
// Kontrola parametrów generatora i liczb po nich.
function sprawdzGen({ maxN, maxM, k = 0, dalej }) {
    return (inp) => {
        const t = inp.trim().split(/\s+/);
        if (!dobryGen(t, 0, maxN, maxM)) return 'parametry generatora';
        const v = t.slice(5).map(Number);
        if (k >= 0 && v.length !== k) return 'liczba danych';
        return dalej && !dalej(v, Number(t[0])) ? 'dane po generatorze' : null;
    };
}

const H = '#include <bits/stdc++.h>\nusing namespace std;\n';
// wzorcówka: wczytaj n i q oraz P
const NQ = H + `int main() {
    int n, q;
    cin >> n >> q;
    vector<long long> P(n + 1, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; P[i] = P[i - 1] + x; }
`;
const GEN = H + `int main() {
    int n;
    long long s, a, b, m;
    cin >> n >> s >> a >> b >> m;
    vector<long long> x(n + 1);
    x[1] = s;
    for (int i = 2; i <= n; i++) x[i] = (x[i - 1] * a + b) % m;
`;
const GEN_OPIS = 'Liczb jest za dużo, żeby je wczytywać, więc program tworzy je sam — generatorem znanym z lekcji o złożoności czasowej: x₁ = s, a każda następna to xᵢ = (xᵢ₋₁ · a + b) mod m.';
const GEN_KOD = 'vector<long long> x(n + 1); x[1] = s; for (int i = 2; i <= n; i++) x[i] = (x[i - 1] * a + b) % m;';

module.exports = { generuj, losGen, czytajGen, dobryGen, KOD_GEN, lin, pre, prz, pytania, zPytaniami, napisZPytaniami, sprawdz, sprawdzCiag, sprawdzGen, H, NQ, GEN, GEN_OPIS, GEN_KOD };
