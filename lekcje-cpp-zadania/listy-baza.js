// Listy — baza zadań na koniec lekcji: 28 zadań od łatwych do trudnych (10 / 10 / 8), które łączą wszystkie części lekcji:
// łańcuch nast, usuwanie i wstawianie w O(1), std::list z iteratorami, kursor, kółko, sąsiedzi po usunięciu i wiele list
// naraz — a na koniec wielki finał: notatnik z wieloma wierszami.
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { toks } = h;
    const P = require('./listy-pomoc');
    const { calk, Lista, lub, rozne, mulmod, PQ, wiecejKrotka, IMIONA, PRODUKTY } = P;
    const R = String.raw;
    const nums = (inp) => toks(inp).map(Number);
    const linie = (inp) => inp.split('\n');
    const slowaW = (w) => w.trim().split(/\s+/);
    const losWaga = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
    const SYL = ['ba', 'be', 'bi', 'bo', 'da', 'de', 'do', 'ka', 'ke', 'ki', 'ko', 'la', 'le', 'li', 'lo', 'ma', 'me', 'mi', 'mo', 'na', 'ne', 'ni', 'no', 'ra', 're', 'ri', 'ro', 'sa', 'se', 'so', 'ta', 'te', 'to', 'wa', 'we', 'za', 'ze', 'zo'];
    const IMIONA10 = IMIONA.filter((x) => x.length <= 10);
    // ile różnych imion: najpierw prawdziwe, potem wymyślone z sylab (4–8 liter)
    function pulaImion(r, ile) {
        const s = new Set(r.shuffle(IMIONA10.slice()).slice(0, ile));
        while (s.size < ile) { const w = Array.from({ length: r.int(2, 4) }, () => r.pick(SYL)).join(''); s.add(w[0].toUpperCase() + w.slice(1)); }
        return r.shuffle([...s]);
    }
    const literyLos = (r, n, alf = 26) => Array.from({ length: n }, () => String.fromCharCode(97 + r.int(0, alf - 1))).join('');
    const mod = (a, n) => ((a % n) + n) % n;
    // zbiór z losowaniem elementu w O(1) (liczby albo napisy)
    class Worek {
        constructor() { this.t = []; this.poz = new Map(); }
        ma(x) { return this.poz.has(x); }
        dodaj(x) { this.poz.set(x, this.t.length); this.t.push(x); }
        usun(x) { const i = this.poz.get(x), o = this.t.pop(); if (o !== x) { this.t[i] = o; this.poz.set(o, i); } this.poz.delete(x); }
        los(r) { return r.pick(this.t); }
        get ile() { return this.t.length; }
    }
    // ciąg z generatora x₁ = s, xᵢ = (xᵢ₋₁·a + b) mod m
    function ciag(n, s, a, b, m) {
        const x = new Float64Array(n);
        let v = s;
        for (let i = 0; i < n; i++) { if (i > 0) v = (mulmod(v, a, m) + b) % m; x[i] = v; }
        return x;
    }
    const nwd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
    const wzglednie = (r, n) => { let k; do { k = r.int(0, n - 1); } while (nwd(k, n) !== 1); return k; };
    const bezpieczna = (s) => { if (!Number.isSafeInteger(s)) throw new Error('wynik poza zakresem dokładnych liczb JS'); return s; };

    // numery 1..n posortowane po (w[i], i), a gdy odwrotnie — po (w[i], −i); klucz w·2²⁰ ± i jest dokładny w double (w < 2³⁰, i < 2²⁰)
    const B20 = 2 ** 20;
    function poKluczu(n, w, odwrotnie = false) {
        const t = new Float64Array(n);
        for (let i = 1; i <= n; i++) t[i - 1] = w[i] * B20 + (odwrotnie ? B20 - 1 - i : i);
        t.sort();
        return Array.from(t, (v) => (odwrotnie ? B20 - 1 - (v % B20) : v % B20));
    }
    // Lampki: suma najdłuższych serii po kolejnych przepaleniach — od końca, na liście przepalonych lampek
    function lampki(n, q, k, c) {
        const pos = new Float64Array(q + 2);
        for (let j = 1; j <= q; j++) pos[j] = ((j * k + c) % n) + 1;
        const L = new Lista(q, poKluczu(q, pos));
        pos[q + 1] = n + 1;
        let mx = 0;
        for (let i = 0; i !== L.K; i = L.nast[i]) mx = Math.max(mx, pos[L.nast[i]] - pos[i] - 1);
        let suma = mx;
        for (let j = q; j >= 2; j--) { const a = L.poprz[j], b = L.nast[j]; L.usun(j); mx = Math.max(mx, pos[b] - pos[a] - 1); suma += mx; }
        return bezpieczna(suma);
    }
    // Mediana z usuwaniem: lista posortowana po (wartość, numer) i wskaźnik na medianę przesuwany o jedno miejsce
    function mediany(n, k, s, a, b, m) {
        const v = new Float64Array(n + 2), x = ciag(n, s, a, b, m);
        for (let i = 1; i <= n; i++) v[i] = x[i - 1];
        const kol = poKluczu(n, v), L = new Lista(n, kol);
        const przed = (i, j) => v[i] < v[j] || (v[i] === v[j] && i < j);
        let med = kol[((n + 1) >> 1) - 1], ile = n, suma = v[med];
        for (let j = 1; j <= n - 1; j++) {
            const y = ((j * k) % n) + 1;
            if (ile % 2 === 1) { if (y === med || przed(med, y)) med = L.poprz[med]; } else if (y === med || przed(y, med)) med = L.nast[med];
            L.usun(y);
            ile--;
            suma += v[med];
        }
        return bezpieczna(suma);
    }
    // Sygnały: najbliższa ściśle wyższa wieża z lewej (przejście 1) i z prawej (przejście 2)
    function sygnaly(n, s, a, b, m) {
        const h = new Float64Array(n + 2), x = ciag(n, s, a, b, m), lewy = new Int32Array(n + 1), ids = Array.from({ length: n }, (_, i) => i + 1);
        for (let i = 1; i <= n; i++) h[i] = x[i - 1];
        let L = new Lista(n, ids);
        for (const i of poKluczu(n, h)) { lewy[i] = L.poprz[i]; L.usun(i); }
        L = new Lista(n, ids);
        let suma = 0;
        for (const i of poKluczu(n, h, true)) {
            const P = L.nast[i], l = lewy[i];
            let d = -1;
            if (l !== 0) d = i - l;
            if (P !== L.K && (d < 0 || P - i < d)) d = P - i;
            if (d > 0) suma += d;
            L.usun(i);
        }
        return bezpieczna(suma);
    }
    // Lekcja tańca: kopiec par chłopiec–dziewczyna {różnica, lewy, prawy} z leniwym usuwaniem
    function taniec(n, s, a, b, m) {
        const x = ciag(n, s, a, b, m), pl = new Uint8Array(n + 2), u = new Float64Array(n + 2);
        for (let i = 1; i <= n; i++) { pl[i] = x[i - 1] % 2; u[i] = Math.floor(x[i - 1] / 2); }
        const L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)), pq = new PQ(wiecejKrotka);
        for (let i = 1; i < n; i++) if (pl[i] !== pl[i + 1]) pq.push([Math.abs(u[i] - u[i + 1]), i, i + 1]);
        let pary = 0, suma = 0, ost = null;
        while (!pq.empty()) {
            const [d, i, j] = pq.top();
            pq.pop();
            if (!L.jest[i] || !L.jest[j] || L.nast[i] !== j) continue;
            pary++; suma += d; ost = [i, j];
            const l = L.poprz[i], p = L.nast[j];
            L.usun(i); L.usun(j);
            if (l !== 0 && p !== L.K && pl[l] !== pl[p]) pq.push([Math.abs(u[l] - u[p]), l, p]);
        }
        return `${pary} ${bezpieczna(suma)}\n${ost ? ost.join(' ') : 'BRAK'}`;
    }
    // LFU w O(1): kubełek-lista dla każdej liczby użyć (strażnik d + f), w kubełku kolejność od najdawniej użytej
    function lfu(k, d, q, s, a, b, m) {
        const S = d, nast = new Int32Array(d + q + 3), poprz = new Int32Array(d + q + 3), cz = new Int32Array(d + 1);
        for (let f = 1; f <= q + 1; f++) nast[S + f] = poprz[S + f] = S + f;
        const wyjmij = (p) => { nast[poprz[p]] = nast[p]; poprz[nast[p]] = poprz[p]; };
        const naKoniec = (f, p) => { const st = S + f, o = poprz[st]; nast[o] = p; poprz[p] = o; nast[p] = st; poprz[st] = p; };
        let x = s, minF = 0, ile = 0, pudla = 0, suma = 0;
        for (let i = 0; i < q; i++) {
            if (i > 0) x = (mulmod(x, a, m) + b) % m;
            const p = (x % d) + 1;
            if (cz[p]) { const f = cz[p]; wyjmij(p); if (minF === f && nast[S + f] === S + f) minF = f + 1; cz[p] = f + 1; naKoniec(f + 1, p); continue; }
            pudla++;
            if (ile === k) { const v = nast[S + minF]; wyjmij(v); cz[v] = 0; suma += v; ile--; }
            cz[p] = 1; naKoniec(1, p); minF = 1; ile++;
        }
        return `${pudla} ${suma}`;
    }
    // Kulki w rzędzie: lista na tablicach, seria wokół kulki i reakcja łańcuchowa
    class Zuma {
        constructor(s, maxNowych) {
            this.n = s.length;
            this.L = new Lista(this.n + maxNowych, Array.from({ length: this.n }, (_, i) => i + 1));
            this.kol = [' ', ...s];
            this.nowe = 0;
            this.znikly = [];
        }
        strzal(x, c) {
            const L = this.L, kol = this.kol, nowa = this.n + ++this.nowe;
            kol[nowa] = c;
            L.wstawZa(x, nowa);
            this.znikly = [];
            let srodek = nowa;
            for (;;) {
                let l = srodek, p = srodek, dl = 1;
                while (L.poprz[l] !== 0 && kol[L.poprz[l]] === kol[srodek]) { l = L.poprz[l]; dl++; }
                while (L.nast[p] !== L.K && kol[L.nast[p]] === kol[srodek]) { p = L.nast[p]; dl++; }
                if (dl < 3) break;
                const a = L.poprz[l], b = L.nast[p];
                for (let i = l; ;) { const nx = L.nast[i]; L.usun(i); this.znikly.push(i); if (i === p) break; i = nx; }
                if (a === 0 || b === L.K || kol[a] !== kol[b]) break;
                srodek = a;
            }
            return this.znikly.length;
        }
        rzad() { return this.L.kolejnosc().map((i) => this.kol[i]).join(''); }
    }
    // Edytor dla dwojga: kursor = numer litery tuż za nim (K — koniec tekstu)
    function dwaKursory(zapis) {
        const L = new Lista(zapis.length), ch = [], kur = [L.K, L.K];
        let kto = 0, nr = 0;
        for (const z of zapis) {
            if (z === 'A' || z === 'B') { kto = z === 'A' ? 0 : 1; continue; }
            if (z === '<') { if (L.poprz[kur[kto]] !== 0) kur[kto] = L.poprz[kur[kto]]; } else if (z === '>') { if (kur[kto] !== L.K) kur[kto] = L.nast[kur[kto]]; } else if (z === '-') {
                const u = L.poprz[kur[kto]];
                if (u !== 0) { if (kur[1 - kto] === u) kur[1 - kto] = kur[kto]; L.usun(u); }
            } else { ch[++nr] = z; L.wstawPrzed(kur[kto], nr); }
        }
        let out = '';
        for (let i = L.nast[0]; ; i = L.nast[i]) {
            if (i === kur[0]) out += 'A';
            if (i === kur[1]) out += 'B';
            if (i === L.K) break;
            out += ch[i];
        }
        return out;
    }
    // Notatnik: wiersze jako napisy, kursor (wiersz r, kolumna k)
    function notatnik(polecenia, stan = { w: [''], r: 0, k: 0 }) {
        const { w } = stan;
        for (const [c, s] of polecenia) {
            const r = stan.r, k = stan.k;
            if (c === 'PISZ') { w[r] = w[r].slice(0, k) + s + w[r].slice(k); stan.k += s.length; } else if (c === 'ENTER') { w.splice(r + 1, 0, w[r].slice(k)); w[r] = w[r].slice(0, k); stan.r++; stan.k = 0; } else if (c === 'BACKSPACE') {
                if (k > 0) { w[r] = w[r].slice(0, k - 1) + w[r].slice(k); stan.k--; } else if (r > 0) { stan.k = w[r - 1].length; w[r - 1] += w[r]; w.splice(r, 1); stan.r--; }
            } else if (c === 'LEWO') { if (k > 0) stan.k--; else if (r > 0) { stan.r--; stan.k = w[r - 1].length; } } else if (c === 'PRAWO') { if (k < w[r].length) stan.k++; else if (r + 1 < w.length) { stan.r++; stan.k = 0; } } else if (c === 'GORA') { if (r > 0) { stan.r--; stan.k = Math.min(k, w[r - 1].length); } } else if (c === 'DOL') { if (r + 1 < w.length) { stan.r++; stan.k = Math.min(k, w[r + 1].length); } } else if (c === 'HOME') stan.k = 0; else stan.k = w[r].length;
        }
        return stan;
    }
    const KOMENDY = ['PISZ', 'ENTER', 'BACKSPACE', 'LEWO', 'PRAWO', 'GORA', 'DOL', 'HOME', 'END'];
    // polecenia notatnika jako pary [polecenie, słowo] albo null, gdy dane są złe
    function czytajNotatnik(inp) {
        const t = linie(inp.trim()), q = Number(t[0]);
        if (!calk(q, 1, 10000) || t.length !== q + 1) return null;
        const pol = [];
        for (let i = 1; i <= q; i++) {
            const w = slowaW(t[i]);
            if (w[0] === 'PISZ') { if (w.length !== 2 || !/^[a-z]{1,10}$/.test(w[1])) return null; pol.push(['PISZ', w[1]]); } else { if (w.length !== 1 || !KOMENDY.includes(w[0])) return null; pol.push([w[0], '']); }
        }
        return pol;
    }

    return [
        // ================================================================ ŁATWE
        {
            id: 'li-b-skarb-czy-petla', krok: 9, level: 'latwe',
            title: 'Podchody z pułapką',
            short: 'Idziesz za numerami jak w podchodach, ale trasa może się zapętlić. Zapisujesz, w którym kroku byłeś na każdej kartce — gdy trafisz na kartkę drugi raz, różnica kroków mówi, ile kartek ma pętla.',
            tags: ['spacer po łańcuchu', 'tablica „w którym kroku tu byłem”', 'wykrywanie pętli'],
            statement: ['Harcerze znowu rozłożyli w lesie n kartek ponumerowanych od 1 do n. Na kartce i jest numer kartki, do której trzeba iść dalej — albo 0, jeśli przy tej kartce leży skarb. Tym razem jakiś żartowniś poprawił kilka numerów i trasa może się zapętlić: wtedy chodziłbyś w kółko i nigdy nie doszedł do skarbu.',
                'Zaczynasz od kartki s. Jeśli dojdziesz do skarbu, wypisz SKARB i liczbę odwiedzonych kartek (razem z pierwszą i z tą, przy której leży skarb). Jeśli wcześniej trafisz na kartkę, na której już byłeś, wypisz PETLA, numer tej kartki i liczbę kartek, z których składa się pętla.'],
            input_format: ['W pierwszym wierszu liczby n i s.', 'W drugim wierszu n liczb: i-ta z nich to numer zapisany na kartce i (0 oznacza skarb).'],
            output_format: ['Jeden wiersz: SKARB k albo PETLA x d.'],
            constraints: ['1 ≤ n ≤ 15 000', '1 ≤ s ≤ n', 'Każda liczba na kartce jest z przedziału od 0 do n.'],
            examples: [
                { input: '6 1\n2 3 4 5 3 0', note: 'Trasa: 1, 2, 3, 4, 5 i znowu 3. Kartka 3 się powtarza, a pętlę tworzą kartki 3, 4 i 5. Do kartki 6, przy której leży skarb, nie da się dojść.' },
                { input: '5 2\n3 4 0 1 2', note: 'Trasa: 2, 4, 1, 3 — a na kartce 3 jest 0, czyli skarb. Odwiedzone są cztery kartki.' },
            ],
            hint: R`int kiedy[15005]; — kiedy[i] to numer kroku, w którym byłeś na kartce i (0 = jeszcze nie byłeś; wyzeruj ją na starcie). Spacer: int t = 0, i = s; while (i != 0 && kiedy[i] == 0) { t++; kiedy[i] = t; i = nast[i]; }. Po pętli: jeśli i == 0 — skarb i t kartek. Inaczej kartka i się powtórzyła, a pętla ma t − kiedy[i] + 1 kartek.`,
            tests: (r) => {
                const gen = (n, dl, petla) => {
                    const sciezka = rozne(r, n, dl), nast = Array.from({ length: n + 1 }, () => r.int(0, n));
                    sciezka.forEach((x, i) => { nast[x] = i + 1 < dl ? sciezka[i + 1] : petla ? sciezka[r.int(0, dl - 1)] : 0; });
                    return `${n} ${sciezka[0]}\n${nast.slice(1).join(' ')}`;
                };
                return ['1 1\n0', '1 1\n1', '2 2\n2 1', '3 3\n0 0 3', gen(10, 4, false), gen(10, 6, true), gen(100, 100, true), gen(15000, 15000, false), gen(15000, 15000, true), gen(15000, 7000, true), gen(15000, 1, true), gen(15000, 9000, false)];
            },
            check: (inp) => { const t = nums(inp), [n, s] = t; if (!calk(n, 1, 15000) || !calk(s, 1, n) || t.length !== n + 2) return 'dane'; return t.slice(2).every((x) => calk(x, 0, n)) ? null : 'kartki'; },
            solve: (inp) => {
                const t = nums(inp), [n, s] = t, nast = [0, ...t.slice(2)], kiedy = new Int32Array(n + 1);
                let k = 0, i = s;
                while (i !== 0 && kiedy[i] === 0) { kiedy[i] = ++k; i = nast[i]; }
                return i === 0 ? `SKARB ${k}` : `PETLA ${i} ${k - kiedy[i] + 1}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[15005], kiedy[15005];
int main() {
    int n, s;
    cin >> n >> s;
    for (int i = 1; i <= n; i++) {
        cin >> nast[i];
        kiedy[i] = 0;
    }
    int t = 0, i = s;
    while (i != 0 && kiedy[i] == 0) {
        t++;
        kiedy[i] = t;
        i = nast[i];
    }
    if (i == 0) cout << "SKARB " << t << "\n";
    else cout << "PETLA " << i << " " << t - kiedy[i] + 1 << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-sztafeta', krok: 9, level: 'latwe',
            title: 'Sztafeta',
            short: 'Łańcuch, w którym zamiast numerów są imiona: map<string, string> nast. Pierwszy biegacz to ten, który podaje pałeczkę, ale sam jej od nikogo nie dostaje.',
            tags: ['map<string, string> jako tablica nast', 'szukanie głowy łańcucha', 'spacer po łańcuchu'],
            statement: ['W sztafecie biegnie n zawodników. Trener zapisał na kartkach wszystkie przekazania pałeczki: kartka „A B” oznacza, że zawodnik A przekazał pałeczkę zawodnikowi B. Każdy zawodnik oprócz pierwszego dostał pałeczkę od dokładnie jednej osoby, a każdy oprócz ostatniego przekazał ją dokładnie jednej osobie — przekazania tworzą jeden łańcuch.',
                'Kartki się wymieszały. Odtwórz kolejność, w jakiej biegli zawodnicy.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z kolejnych n − 1 wierszy przekazanie: imiona A i B.'],
            output_format: ['Jeden wiersz: imiona zawodników w kolejności biegu.'],
            constraints: ['2 ≤ n ≤ 2000', 'Imiona są różne i składają się z 1–10 liter alfabetu łacińskiego.'],
            examples: [{ input: '4\nOla Kuba\nZosia Ola\nKuba Wiktor', note: 'Zosia podaje pałeczkę, ale sama jej od nikogo nie dostaje — to ona biegła pierwsza. Dalej: Zosia → Ola → Kuba → Wiktor.' }],
            hint: R`map<string, string> nast; i set<string> dostaje; — przy każdej kartce: nast[a] = b; dostaje.insert(b);. Pierwszy zawodnik to ten a, którego nie ma w dostaje. Potem spacer: string x = pierwszy; while (true) { cout << x << " "; if (nast.count(x) == 0) break; x = nast[x]; }.`,
            tests: (r) => {
                const gen = (n, uloz) => {
                    const im = pulaImion(r, n), pary = [];
                    for (let i = 0; i + 1 < n; i++) pary.push(`${im[i]} ${im[i + 1]}`);
                    return `${n}\n${(uloz === 'los' ? r.shuffle(pary) : uloz === 'wspak' ? pary.reverse() : pary).join('\n')}`;
                };
                return ['2\nAla Ola', '2\nB A', '3\nKuba Ola\nAla Kuba', gen(6, 'los'), gen(40, 'los'), gen(2000, 'los'), gen(2000, 'wspak'), gen(2000, 'po kolei'), gen(1500, 'los')];
            },
            check: (inp) => {
                const t = linie(inp.trim()), n = Number(t[0]);
                if (!calk(n, 2, 2000) || t.length !== n) return 'dane';
                const nast = new Map(), dost = new Set();
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    if (p.length !== 2 || !p.every((x) => /^[A-Za-z]{1,10}$/.test(x)) || p[0] === p[1] || nast.has(p[0]) || dost.has(p[1])) return 'przekazanie';
                    nast.set(p[0], p[1]); dost.add(p[1]);
                }
                const glowy = [...nast.keys()].filter((a) => !dost.has(a));
                if (glowy.length !== 1) return 'glowa';
                let x = glowy[0], ile = 1;
                const byl = new Set([x]);
                while (nast.has(x)) { x = nast.get(x); if (byl.has(x)) return 'petla'; byl.add(x); ile++; }
                return ile === n ? null : 'lancuch';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), nast = new Map(), dost = new Set();
                for (const w of t.slice(1)) { const [a, b] = slowaW(w); nast.set(a, b); dost.add(b); }
                let x = [...nast.keys()].find((a) => !dost.has(a));
                const out = [x];
                while (nast.has(x)) { x = nast.get(x); out.push(x); }
                return out.join(' ');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    map<string, string> nast;
    set<string> dostaje;
    vector<string> podaja;
    for (int i = 0; i < n - 1; i++) {
        string a, b;
        cin >> a >> b;
        nast[a] = b;
        dostaje.insert(b);
        podaja.push_back(a);
    }
    string x;
    for (const string& a : podaja)
        if (dostaje.count(a) == 0) x = a;
    while (true) {
        cout << x << " ";
        if (nast.count(x) == 0) break;
        x = nast[x];
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-paragon-storno', krok: 9, level: 'latwe',
            title: 'Paragon ze storno',
            short: 'Pozycje paragonu to lista dwukierunkowa na tablicach: SKAN wstawia na koniec, DOPISZ — za wskazaną pozycją, STORNO usuwa w O(1). Numer pozycji to po prostu kolejny numer nabitego produktu.',
            tags: ['wstawianie za k i na koniec', 'usuwanie w O(1)', 'strażnicy 0 i q + 1'],
            statement: ['Kasjerka nabija zakupy na kasę. Każdy nabity produkt dostaje kolejny numer: pierwszy ma numer 1, drugi — 2 i tak dalej (produkty z SKAN i z DOPISZ są numerowane razem). Polecenia:',
                'SKAN nazwa cena — produkt trafia na koniec paragonu; DOPISZ k nazwa cena — kasjerka zapomniała o produkcie i dopisuje go na paragonie tuż za pozycją numer k; STORNO k — pozycja numer k znika z paragonu.',
                'Na koniec wydrukuj paragon: pozycje od góry (nazwa i cena), a w ostatnim wierszu słowo SUMA i łączną cenę.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Pozycje paragonu od góry, każda w osobnym wierszu: nazwa i cena.', 'W ostatnim wierszu: SUMA i suma cen.'],
            constraints: ['1 ≤ q ≤ 2500', 'Nazwy to 1–12 małych liter, ceny — liczby całkowite od 1 do 999.', 'DOPISZ i STORNO dotyczą tylko pozycji, które są na paragonie.'],
            examples: [{ input: '6\nSKAN chleb 5\nSKAN mleko 3\nSKAN jajka 12\nSTORNO 2\nDOPISZ 1 maslo 8\nSKAN ser 15', note: 'Chleb ma numer 1, mleko 2, jajka 3, masło 4, a ser 5. Mleko zostaje skreślone, masło trafia tuż za chleb, a ser na koniec. Suma: 5 + 8 + 12 + 15 = 40.' }],
            hint: R`int nast[2505], poprz[2505], cena[2505]; string nazwa[2505]; — strażnicy to 0 (przed pierwszą pozycją) i K = q + 1 (za ostatnią); na start nast[0] = K, poprz[K] = 0. Napisz funkcję void wstawZa(int x, int y) z czterema przypisaniami. SKAN: wstawZa(poprz[K], nr); DOPISZ: wstawZa(k, nr); STORNO: nast[poprz[k]] = nast[k]; poprz[nast[k]] = poprz[k];.`,
            tests: (r) => {
                const gen = (q, w) => {
                    const jest = new Worek(), out = [];
                    let nr = 0;
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c > 0 && !jest.ile) c = 0;
                        if (c === 0) { jest.dodaj(++nr); out.push(`SKAN ${r.pick(PRODUKTY)} ${r.int(1, 999)}`); } else if (c === 1) { const k = jest.los(r); jest.dodaj(++nr); out.push(`DOPISZ ${k} ${r.pick(PRODUKTY)} ${r.int(1, 999)}`); } else { const k = jest.los(r); jest.usun(k); out.push(`STORNO ${k}`); }
                    }
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nSKAN chleb 5', '2\nSKAN chleb 5\nSTORNO 1', '3\nSKAN a 1\nDOPISZ 1 b 2\nDOPISZ 1 c 3', '4\nSKAN x 9\nDOPISZ 1 y 8\nSTORNO 1\nSKAN z 7', gen(10, [3, 1, 1]), gen(100, [3, 2, 2]), gen(2500, [3, 2, 2]),
                    gen(2500, [2, 3, 3]), gen(2500, [5, 0, 4]), gen(2500, [1, 4, 3]), gen(2000, [3, 1, 3])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 2500) || t.length !== q + 1) return 'dane';
                const jest = new Set();
                let nr = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), prod = (a, b) => /^[a-z]{1,12}$/.test(a) && calk(Number(b), 1, 999);
                    if (p[0] === 'SKAN' && p.length === 3 && prod(p[1], p[2])) jest.add(++nr);
                    else if (p[0] === 'DOPISZ' && p.length === 4 && jest.has(Number(p[1])) && prod(p[2], p[3])) jest.add(++nr);
                    else if (p[0] === 'STORNO' && p.length === 2 && jest.has(Number(p[1]))) jest.delete(Number(p[1]));
                    else return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]), L = new Lista(q), naz = [], cen = [];
                let nr = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    if (p[0] === 'SKAN') { nr++; naz[nr] = p[1]; cen[nr] = Number(p[2]); L.wstawZa(L.ostatni(), nr); } else if (p[0] === 'DOPISZ') { nr++; naz[nr] = p[2]; cen[nr] = Number(p[3]); L.wstawZa(Number(p[1]), nr); } else L.usun(Number(p[1]));
                }
                let s = 0;
                const out = [];
                for (const i of L.kolejnosc()) { out.push(`${naz[i]} ${cen[i]}`); s += cen[i]; }
                out.push(`SUMA ${s}`);
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[2505], poprz[2505], cena[2505];
string nazwa[2505];
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int q;
    cin >> q;
    int K = q + 1, nr = 0;
    nast[0] = K;
    poprz[K] = 0;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "SKAN") {
            nr++;
            cin >> nazwa[nr] >> cena[nr];
            wstawZa(poprz[K], nr);
        } else if (cmd == "DOPISZ") {
            int k;
            cin >> k;
            nr++;
            cin >> nazwa[nr] >> cena[nr];
            wstawZa(k, nr);
        } else {
            int k;
            cin >> k;
            nast[poprz[k]] = nast[k];
            poprz[nast[k]] = poprz[k];
        }
    }
    int suma = 0;
    for (int i = nast[0]; i != K; i = nast[i]) {
        cout << nazwa[i] << " " << cena[i] << "\n";
        suma += cena[i];
    }
    cout << "SUMA " << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-przesun-na-przod', krok: 9, level: 'latwe',
            title: 'Słoiki na półce',
            short: 'Miejsce słoika liczysz spacerem od początku listy, a potem przenosisz go na początek: usunięcie i wstawienie za strażnikiem 0 — albo polka.splice(polka.begin(), polka, it) na std::list.',
            tags: ['spacer z licznikiem', 'przeniesienie na początek', 'splice w obrębie jednej listy'],
            statement: ['Na półce stoi n słoików z przetworami, ponumerowanych od 1 do n, w kolejności od lewej. Babcia q razy sięga po słoik: najpierw liczy, którym z kolei od lewej jest szukany słoik, a gdy z niego skorzysta, odstawia go na sam początek półki (z lewej strony). Pozostałe słoiki nie zmieniają kolejności.',
                'Wypisz, którym z kolei był słoik przy każdym sięgnięciu, a na koniec — kolejność słoików na półce.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu q numerów słoików w kolejności sięgania.'],
            output_format: ['W pierwszym wierszu q liczb: miejsca kolejnych słoików.', 'W drugim wierszu numery słoików na półce od lewej.'],
            constraints: ['1 ≤ n ≤ 2000', '1 ≤ q ≤ 3000', 'Numery słoików są od 1 do n (mogą się powtarzać).'],
            examples: [{ input: '5 4\n3 3 5 1', note: 'Słoik 3 stoi trzeci, a po odstawieniu półka wygląda tak: 3 1 2 4 5. Teraz słoik 3 jest pierwszy. Słoik 5 stoi piąty: 5 3 1 2 4. Słoik 1 jest trzeci: 1 5 3 2 4.' }],
            hint: R`list<int> polka; z liczbami 1..n. Sięgnięcie: int poz = 1; auto it = polka.begin(); while (*it != x) { ++it; poz++; } cout << poz << " "; polka.splice(polka.begin(), polka, it); — splice przenosi jeden element w obrębie tej samej listy, bez kopiowania. Na tablicach: usuń x i wstaw go za strażnikiem 0.`,
            tests: (r) => {
                const gen = (n, q, typ) => {
                    const ulub = Array.from({ length: Math.min(n, 15) }, () => r.int(1, n));
                    const t = Array.from({ length: q }, (_, i) => (typ === 'ulubione' ? r.pick(ulub) : typ === 'po kolei' ? (i % n) + 1 : r.int(1, n)));
                    return `${n} ${q}\n${t.join(' ')}`;
                };
                return ['1 1\n1', '2 2\n2 2', '3 3\n3 2 1', gen(5, 10, 'los'), gen(50, 200, 'los'), gen(2000, 3000, 'los'), gen(2000, 3000, 'ulubione'), gen(2000, 3000, 'po kolei'), gen(1, 3000, 'los'), gen(700, 3000, 'po kolei')];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 2000) || !calk(q, 1, 3000) || t.length !== q + 2) return 'dane'; return t.slice(2).every((x) => calk(x, 1, n)) ? null : 'numery'; },
            solve: (inp) => {
                const t = nums(inp), [n] = t, polka = Array.from({ length: n }, (_, i) => i + 1), poz = [];
                for (const x of t.slice(2)) { const i = polka.indexOf(x); poz.push(i + 1); polka.splice(i, 1); polka.unshift(x); }
                return `${poz.join(' ')}\n${polka.join(' ')}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, q;
    cin >> n >> q;
    list<int> polka;
    for (int i = 1; i <= n; i++) polka.push_back(i);
    for (int j = 0; j < q; j++) {
        int x;
        cin >> x;
        int poz = 1;
        auto it = polka.begin();
        while (*it != x) {
            ++it;
            poz++;
        }
        cout << poz << " ";
        polka.splice(polka.begin(), polka, it);
    }
    cout << "\n";
    for (int x : polka) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-ranking-na-zywo', krok: 9, level: 'latwe',
            title: 'Ranking na żywo',
            short: 'Wyprzedzenie to przeniesienie: wyjmij x z listy i wstaw go tuż przed y, czyli za poprz[y]. Kto jest na k-tym miejscu, sprawdzasz spacerem od początku: k − 1 kroków.',
            tags: ['przenoszenie: usuń i wstaw przed', 'spacer do k-tego', 'lista ze strażnikami'],
            statement: ['W wyścigu kolarskim jedzie n zawodników; na starcie prowadzi zawodnik 1, za nim jedzie 2, potem 3 i tak dalej. Komentator dostaje meldunki:',
                'WYPRZEDZA x y — zawodnik x wyprzedził zawodnika y (y jechał gdzieś przed x) i jedzie teraz tuż przed nim; MIEJSCE k — wypisz numer zawodnika, który jest teraz na k-tym miejscu.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jeden meldunek.'],
            output_format: ['Dla każdego meldunku MIEJSCE jeden wiersz z numerem zawodnika.'],
            constraints: ['2 ≤ n ≤ 2000', '1 ≤ q ≤ 5000', 'W meldunku WYPRZEDZA x ≠ y, a y jedzie przed x.', '1 ≤ k ≤ n'],
            examples: [{ input: '5 5\nWYPRZEDZA 4 2\nMIEJSCE 2\nWYPRZEDZA 5 1\nMIEJSCE 1\nMIEJSCE 4', note: 'Po pierwszym meldunku kolejność to 1 4 2 3 5, więc drugie miejsce zajmuje 4. Po drugim: 5 1 4 2 3 — prowadzi 5, a czwarty jest 2.' }],
            hint: R`Lista na tablicach nast i poprz ze strażnikami 0 i n + 1. WYPRZEDZA x y: najpierw wyjmij x (nast[poprz[x]] = nast[x]; poprz[nast[x]] = poprz[x];), potem wstaw go za poprz[y] — czyli tuż przed y. MIEJSCE k: int i = nast[0]; for (int j = 1; j < k; j++) i = nast[i]; cout << i << "\n";.`,
            tests: (r) => {
                const gen = (n, q, pM, blisko) => {
                    const kol = Array.from({ length: n }, (_, i) => i + 1), out = [];
                    for (let i = 0; i < q; i++) {
                        if (r() < pM) { out.push(`MIEJSCE ${r.int(1, n)}`); continue; }
                        const ix = r.int(1, n - 1), x = kol[ix], iy = r() < blisko ? ix - 1 : r.int(0, ix - 1), y = kol[iy];
                        kol.splice(ix, 1); kol.splice(iy, 0, x);
                        out.push(`WYPRZEDZA ${x} ${y}`);
                    }
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['2 1\nMIEJSCE 2', '2 3\nWYPRZEDZA 2 1\nMIEJSCE 1\nMIEJSCE 2', '3 2\nWYPRZEDZA 3 1\nMIEJSCE 3', gen(5, 12, 0.4, 0.5), gen(60, 300, 0.4, 0.5), gen(2000, 5000, 0.5, 0.5), gen(2000, 5000, 0.3, 0.9), gen(2000, 5000, 0.6, 0.1), gen(2, 5000, 0.5, 1)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 2, 2000) || !calk(q, 1, 5000) || t.length !== q + 1) return 'dane';
                const kol = Array.from({ length: n }, (_, i) => i + 1);
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    if (p[0] === 'MIEJSCE' && p.length === 2 && calk(Number(p[1]), 1, n)) continue;
                    if (p[0] !== 'WYPRZEDZA' || p.length !== 3) return 'meldunek';
                    const x = Number(p[1]), y = Number(p[2]); if (!calk(x, 1, n) || !calk(y, 1, n) || x === y) return 'numery';
                    const ix = kol.indexOf(x), iy = kol.indexOf(y); if (iy > ix) return 'y za x';
                    kol.splice(ix, 1); kol.splice(iy, 0, x);
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n] = slowaW(t[0]).map(Number), L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)), out = [];
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    if (p[0] === 'MIEJSCE') { let i = L.nast[0]; for (let j = 1; j < Number(p[1]); j++) i = L.nast[i]; out.push(i); } else { const x = Number(p[1]), y = Number(p[2]); L.usun(x); L.wstawPrzed(y, x); }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[2005], poprz[2005];
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "WYPRZEDZA") {
            int x, y;
            cin >> x >> y;
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
            wstawZa(poprz[y], x);
        } else {
            int k;
            cin >> k;
            int i = nast[0];
            for (int s = 1; s < k; s++) i = nast[i];
            cout << i << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-b-kolejka-do-lekarza', krok: 9, level: 'latwe',
            title: 'Kolejka do lekarza',
            short: 'Dwie listy: pilni i zwykli. Pilny pacjent staje na końcu listy pilnych, a do gabinetu najpierw wchodzą pilni. Rezygnacja to find i erase na tej liście, na której stoi pacjent.',
            tags: ['dwie list<string>', 'front, pop_front, push_back', 'find i erase'],
            statement: ['Do przychodni przychodzą pacjenci. Polecenia:',
                'PRZYCHODZI imie — pacjent staje na końcu kolejki; PILNY imie — pacjent w pilnej sprawie staje tuż za ostatnim pilnym pacjentem, który czeka w kolejce, a jeśli takiego nie ma — na samym początku kolejki; WCHODZI — pierwszy pacjent z kolejki wchodzi do gabinetu: wypisz jego imię albo PUSTO, jeśli nikt nie czeka; REZYGNUJE imie — pacjent wychodzi z kolejki.',
                'Każde imię pojawia się w poleceniach PRZYCHODZI i PILNY najwyżej raz, a REZYGNUJE dotyczy tylko pacjentów, którzy czekają w kolejce.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego WCHODZI jeden wiersz: imię albo PUSTO.'],
            constraints: ['1 ≤ q ≤ 3000', 'Imiona składają się z 1–10 liter alfabetu łacińskiego.'],
            examples: [{ input: '8\nPRZYCHODZI Ala\nPRZYCHODZI Bartek\nPILNY Celina\nPILNY Darek\nWCHODZI\nREZYGNUJE Ala\nWCHODZI\nWCHODZI', note: 'Celina staje na początku, a Darek — za nią: Celina, Darek, Ala, Bartek. Wchodzi Celina, Ala rezygnuje, a potem wchodzą Darek i Bartek.' }],
            hint: R`list<string> pilni, zwykli;. WCHODZI: jeśli pilni nie są puste — wypisz pilni.front() i zrób pilni.pop_front(); inaczej to samo ze zwykli (albo PUSTO). REZYGNUJE: auto it = find(pilni.begin(), pilni.end(), imie); if (it != pilni.end()) pilni.erase(it); else zwykli.erase(find(zwykli.begin(), zwykli.end(), imie));.`,
            tests: (r) => {
                const gen = (q, w) => {
                    const im = pulaImion(r, q), pilni = [], zwykli = [], out = [];
                    let nowy = 0;
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 3 && !pilni.length && !zwykli.length) c = 2;
                        if (c === 0) { zwykli.push(im[nowy]); out.push(`PRZYCHODZI ${im[nowy++]}`); } else if (c === 1) { pilni.push(im[nowy]); out.push(`PILNY ${im[nowy++]}`); } else if (c === 2) { if (pilni.length) pilni.shift(); else zwykli.shift(); out.push('WCHODZI'); } else {
                            const j = r.int(0, pilni.length + zwykli.length - 1), s = j < pilni.length ? pilni.splice(j, 1)[0] : zwykli.splice(j - pilni.length, 1)[0];
                            out.push(`REZYGNUJE ${s}`);
                        }
                    }
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nWCHODZI', '3\nPRZYCHODZI Ala\nWCHODZI\nWCHODZI', '4\nPILNY Ola\nPILNY Ela\nREZYGNUJE Ola\nWCHODZI', '5\nPRZYCHODZI A\nPILNY B\nREZYGNUJE B\nPILNY C\nWCHODZI', gen(12, [3, 2, 3, 1]), gen(200, [3, 2, 3, 1]),
                    gen(3000, [3, 2, 3, 1]), gen(3000, [4, 1, 2, 2]), gen(3000, [1, 3, 3, 1]), gen(3000, [3, 3, 1, 1]), gen(3000, [2, 2, 4, 0])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 3000) || t.length !== q + 1) return 'dane';
                const byl = new Set(), pilni = [], zwykli = [];
                for (const w of t.slice(1)) {
                    const p = slowaW(w), nowy = p.length === 2 && /^[A-Za-z]{1,10}$/.test(p[1]) && !byl.has(p[1]);
                    if (p[0] === 'PRZYCHODZI' && nowy) { byl.add(p[1]); zwykli.push(p[1]); } else if (p[0] === 'PILNY' && nowy) { byl.add(p[1]); pilni.push(p[1]); } else if (p[0] === 'WCHODZI' && p.length === 1) { if (pilni.length) pilni.shift(); else zwykli.shift(); } else if (p[0] === 'REZYGNUJE' && p.length === 2) {
                        const i = pilni.indexOf(p[1]), j = zwykli.indexOf(p[1]);
                        if (i >= 0) pilni.splice(i, 1); else if (j >= 0) zwykli.splice(j, 1); else return 'rezygnuje';
                    } else return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const pilni = [], zwykli = [], out = [];
                for (const w of linie(inp.trim()).slice(1)) {
                    const [c, s] = slowaW(w);
                    if (c === 'PRZYCHODZI') zwykli.push(s); else if (c === 'PILNY') pilni.push(s); else if (c === 'WCHODZI') out.push(pilni.length ? pilni.shift() : zwykli.length ? zwykli.shift() : 'PUSTO'); else { const i = pilni.indexOf(s); if (i >= 0) pilni.splice(i, 1); else zwykli.splice(zwykli.indexOf(s), 1); }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<string> pilni, zwykli;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "PRZYCHODZI") {
            string s;
            cin >> s;
            zwykli.push_back(s);
        } else if (cmd == "PILNY") {
            string s;
            cin >> s;
            pilni.push_back(s);
        } else if (cmd == "WCHODZI") {
            if (!pilni.empty()) {
                cout << pilni.front() << "\n";
                pilni.pop_front();
            } else if (!zwykli.empty()) {
                cout << zwykli.front() << "\n";
                zwykli.pop_front();
            } else {
                cout << "PUSTO\n";
            }
        } else {
            string s;
            cin >> s;
            auto it = find(pilni.begin(), pilni.end(), s);
            if (it != pilni.end()) pilni.erase(it);
            else zwykli.erase(find(zwykli.begin(), zwykli.end(), s));
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-b-wyliczanka-imion', krok: 9, level: 'latwe',
            title: 'Wyliczanka imion',
            short: 'Wyliczanka w kółku, w której długość następnego liczenia to liczba liter w imieniu dziecka, które właśnie wyszło. Pierwsze k może być ogromne — liczysz (k − 1) % ile kroków.',
            tags: ['lista w kółku', 'krok (k − 1) % ile', 'długość imienia jako nowe k'],
            statement: ['n dzieci stoi w kółku w kolejności z wejścia (za ostatnim dzieckiem stoi znowu pierwsze). Wyliczankę zaczyna pierwsze dziecko: odlicza się k dzieci (dziecko, od którego zaczyna się liczenie, to „jeden”), a k-te odliczone dziecko wychodzi z kółka.',
                'Następne liczenie zaczyna się od dziecka, które stało tuż za tym, które wyszło, a odlicza się tym razem tyle dzieci, ile liter ma imię dziecka, które właśnie wyszło. I tak dalej, aż wszystkie dzieci wyjdą. Wypisz imiona w kolejności wychodzenia.'],
            input_format: ['W pierwszym wierszu liczby n i k.', 'W drugim wierszu n imion.'],
            output_format: ['n wierszy: imiona w kolejności wychodzenia z kółka.'],
            constraints: ['1 ≤ n ≤ 2000', '1 ≤ k ≤ 10⁹', 'Imiona składają się z 1–12 liter alfabetu łacińskiego (mogą się powtarzać).'],
            examples: [{ input: '5 2\nAla Bartek Ola Kuba Ewa', note: 'Odliczamy 2 od Ali: wychodzi Bartek (6 liter). Od Oli liczymy 6: Ola, Kuba, Ewa, Ala, Ola, Kuba — wychodzi Kuba (4 litery). Od Ewy liczymy 4: Ewa, Ala, Ola, Ewa — wychodzi Ewa. Od Ali liczymy 3: Ala, Ola, Ala — wychodzi Ala. Na końcu Ola.' }],
            hint: R`list<string> kolo; i iterator it na dziecko, od którego zaczyna się liczenie. Liczenie: int ile = kolo.size(); for (int s = 0; s < (k - 1) % ile; s++) { ++it; if (it == kolo.end()) it = kolo.begin(); }. Wychodzi *it: wypisz je, ustaw k = it->size(); it = kolo.erase(it); if (it == kolo.end()) it = kolo.begin();.`,
            tests: (r) => {
                const imie = () => (r() < 0.7 ? r.pick(IMIONA) : ((w) => w[0].toUpperCase() + w.slice(1))(literyLos(r, r.int(1, 12))));
                const gen = (n, k) => `${n} ${k}\n${Array.from({ length: n }, imie).join(' ')}`;
                return ['1 5\nAla', '2 1\nOla Ela', '3 1000000000\nA Bb Ccc', '4 4\nAbcdefghijkl A Ab Abc', gen(5, 3), gen(30, 1000000000), gen(2000, r.int(1, 1e9)), gen(2000, 1), gen(2000, 7), gen(1000, 999999937)];
            },
            check: (inp) => { const t = linie(inp.trim()); if (t.length !== 2) return 'dane'; const [n, k] = slowaW(t[0]).map(Number), im = slowaW(t[1]); if (!calk(n, 1, 2000) || !calk(k, 1, 1e9) || im.length !== n) return 'dane'; return im.every((s) => /^[A-Za-z]{1,12}$/.test(s)) ? null : 'imiona'; },
            solve: (inp) => {
                const t = linie(inp.trim()), a = slowaW(t[1]), out = [];
                let [, k] = slowaW(t[0]).map(Number), i = 0;
                while (a.length) { i = (i + ((k - 1) % a.length)) % a.length; out.push(a[i]); k = a[i].length; a.splice(i, 1); if (a.length) i %= a.length; }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, k;
    cin >> n >> k;
    list<string> kolo;
    for (int i = 0; i < n; i++) {
        string s;
        cin >> s;
        kolo.push_back(s);
    }
    auto it = kolo.begin();
    while (!kolo.empty()) {
        int ile = kolo.size();
        for (int s = 0; s < (k - 1) % ile; s++) {
            ++it;
            if (it == kolo.end()) it = kolo.begin();
        }
        cout << *it << "\n";
        k = it->size();
        it = kolo.erase(it);
        if (it == kolo.end()) it = kolo.begin();
    }
    return 0;
}`,
        },
        {
            id: 'li-b-bransoletka', krok: 9, level: 'latwe',
            title: 'Bransoletka',
            short: 'Koraliki w kółku i zapięcie, które działa jak kursor. Obrót o k to ((k % ile) + ile) % ile kroków w jedną stronę — także dla ujemnego k. Po zdjęciu koralika zapięcie trafia przed następny.',
            tags: ['lista w kółku', 'obrót: ((k % ile) + ile) % ile', 'czytanie z zawijaniem'],
            statement: ['Bransoletka to n koralików z literkami nawleczonych w kółko: na początku i-ty koralik ma i-tą literę napisu s, a za ostatnim koralikiem jest znowu pierwszy. Zapięcie jest tuż przed pierwszym koralikiem. Polecenia:',
                'OBROC k — zapięcie przesuwa się o k koralików w stronę nawlekania (dla ujemnego k — w przeciwną stronę); ZDEJMIJ — koralik tuż za zapięciem zostaje zdjęty, a zapięcie trafia przed następny koralik; CZYTAJ m — wypisz litery m kolejnych koralików, zaczynając od tego tuż za zapięciem (jeśli koralików jest mniej niż m, czytasz dalej od początku kółka).'],
            input_format: ['W pierwszym wierszu napis s.', 'W drugim wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego CZYTAJ jeden wiersz z m literami.'],
            constraints: ['1 ≤ |s| ≤ 3000, s składa się z małych liter', '1 ≤ q ≤ 3000', '|k| ≤ 10⁹', '1 ≤ m ≤ 50', 'Poleceń CZYTAJ jest najwyżej 500.', 'ZDEJMIJ pojawia się tylko wtedy, gdy na bransoletce są co najmniej 2 koraliki.'],
            examples: [{ input: 'abcde\n6\nCZYTAJ 3\nOBROC 2\nCZYTAJ 7\nZDEJMIJ\nOBROC -1\nCZYTAJ 4', note: 'Zapięcie jest przed a, więc czytamy abc. Po obrocie o 2 jest przed c — czytając 7 liter, przechodzimy przez koniec kółka: cdeabcd. Zdejmujemy c (zostaje abde, a zapięcie jest przed d), obrót o −1 przenosi je przed b: bdea.' }],
            hint: R`Kółko na tablicach nast i poprz (koralik i ma literę s[i - 1]) i zmienna cur — koralik tuż za zapięciem. OBROC k: int kroki = ((k % ile) + ile) % ile; i tyle razy cur = nast[cur]; — obrót o −1 to to samo, co obrót o ile − 1. ZDEJMIJ: int x = cur; cur = nast[x]; nast[poprz[x]] = nast[x]; poprz[nast[x]] = poprz[x]; ile--;.`,
            tests: (r) => {
                const gen = (n, q, w, kMax) => {
                    let ile = n, czyt = 0;
                    const out = [];
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 1 && ile < 2) c = 0;
                        if (c === 2 && czyt >= 500) c = 0;
                        if (c === 0) out.push(`OBROC ${r.int(-kMax, kMax)}`); else if (c === 1) { ile--; out.push('ZDEJMIJ'); } else { czyt++; out.push(`CZYTAJ ${r.int(1, 50)}`); }
                    }
                    return `${literyLos(r, n)}\n${q}\n${out.join('\n')}`;
                };
                return ['a\n2\nCZYTAJ 5\nOBROC -1000000000', 'ab\n4\nZDEJMIJ\nCZYTAJ 3\nOBROC 7\nCZYTAJ 1', 'xyz\n3\nOBROC -4\nCZYTAJ 6\nOBROC 1000000000', gen(5, 10, [2, 1, 2], 10), gen(50, 200, [2, 1, 2], 100),
                    gen(3000, 3000, [3, 1, 1], 1e9), gen(3000, 3000, [1, 3, 1], 1e9), gen(3000, 3000, [2, 0, 1], 5), gen(2, 3000, [2, 1, 1], 1e9), gen(1500, 3000, [1, 1, 1], 1e9)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), s = (t[0] || '').trim(), q = Number(t[1]);
                if (!/^[a-z]{1,3000}$/.test(s) || !calk(q, 1, 3000) || t.length !== q + 2) return 'dane';
                let ile = s.length, czyt = 0;
                for (const w of t.slice(2)) {
                    const p = slowaW(w);
                    if (p[0] === 'OBROC' && p.length === 2 && calk(Number(p[1]), -1e9, 1e9)) continue;
                    if (p[0] === 'ZDEJMIJ' && p.length === 1) { if (ile < 2) return 'zdejmij'; ile--; continue; }
                    if (p[0] === 'CZYTAJ' && p.length === 2 && calk(Number(p[1]), 1, 50)) { czyt++; continue; }
                    return 'polecenie';
                }
                return czyt <= 500 ? null : 'czytaj';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), a = [...t[0].trim()], out = [];
                let c = 0;
                for (const w of t.slice(2)) {
                    const p = slowaW(w);
                    if (p[0] === 'OBROC') c = mod(c + mod(Number(p[1]), a.length), a.length); else if (p[0] === 'ZDEJMIJ') { a.splice(c, 1); c %= a.length; } else { const m = Number(p[1]); let s = ''; for (let i = 0; i < m; i++) s += a[(c + i) % a.length]; out.push(s); }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005];
int main() {
    string s;
    int q;
    cin >> s >> q;
    int n = s.size(), ile = n, cur = 1;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "OBROC") {
            int k;
            cin >> k;
            int kroki = ((k % ile) + ile) % ile;
            for (int t = 0; t < kroki; t++) cur = nast[cur];
        } else if (cmd == "ZDEJMIJ") {
            int x = cur;
            cur = nast[x];
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
            ile--;
        } else {
            int m;
            cin >> m;
            int i = cur;
            for (int t = 0; t < m; t++) {
                cout << s[i - 1];
                i = nast[i];
            }
            cout << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-b-dyzury', krok: 9, level: 'latwe',
            title: 'Dyżury w kółku',
            short: 'Lista uczniów i iterator na tego, kto ma najbliższy dyżur. Gdy ten właśnie uczeń się wypisuje, iterator najpierw przechodzi na następnego — inaczej wskazywałby na usunięty element.',
            tags: ['iterator jako wskaźnik dyżuru', 'zawijanie: end() → begin()', 'erase i insert w środku listy'],
            statement: ['W klasie dyżury pełni się po kolei, w kółku: uczniowie są zapisani na liście, a po ostatnim znowu przychodzi kolej na pierwszego. Pierwszy dyżur ma pierwszy uczeń z listy. Polecenia:',
                'DZIEN — wypisz imię ucznia, który ma dziś dyżur; następny dyżur przypada uczniowi zapisanemu tuż za nim. ODCHODZI imie — uczeń wypisuje się z listy (jeśli to on miał mieć najbliższy dyżur, przechodzi on na ucznia zapisanego tuż za nim). DOCHODZI imie po — nowy uczeń zostaje zapisany na liście tuż za uczniem po.',
                'Imiona na liście są różne, a lista nigdy nie jest pusta.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n imion — lista na początku.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego DZIEN jeden wiersz z imieniem.'],
            constraints: ['1 ≤ n ≤ 1000', '1 ≤ q ≤ 3000', 'Imiona składają się z 1–10 liter alfabetu łacińskiego.'],
            examples: [{ input: '3 6\nAla Bartek Celina\nDZIEN\nDOCHODZI Daria Ala\nDZIEN\nODCHODZI Celina\nDZIEN\nDZIEN', note: 'Dyżur ma Ala, a następny będzie miał Bartek. Daria zapisuje się za Alą (Ala, Daria, Bartek, Celina), ale dyżur i tak ma Bartek. Celina, która miała być następna, się wypisuje, więc kolej przechodzi na Alę — po końcu listy wracamy na początek. Potem dyżur ma Daria.' }],
            hint: R`list<string> lista; i auto dyzur = lista.begin();. DZIEN: wypisz *dyzur, potem ++dyzur; if (dyzur == lista.end()) dyzur = lista.begin();. ODCHODZI: auto it = find(lista.begin(), lista.end(), imie); jeśli it == dyzur, najpierw przesuń dyzur dalej (z zawinięciem), dopiero potem lista.erase(it);. DOCHODZI x po: auto it = find(…, po); lista.insert(next(it), x); — gdy po jest ostatni, next(it) to end() i x trafia na koniec.`,
            tests: (r) => {
                const gen = (n, q, w) => {
                    const pula = pulaImion(r, n + q), lista = pula.slice(0, n), out = [];
                    let nowy = n;
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 1 && lista.length < 2) c = 0;
                        if (c === 0) out.push('DZIEN'); else if (c === 1) { const j = r.int(0, lista.length - 1); out.push(`ODCHODZI ${lista[j]}`); lista.splice(j, 1); } else { const j = r.int(0, lista.length - 1), s = pula[nowy++]; out.push(`DOCHODZI ${s} ${lista[j]}`); lista.splice(j + 1, 0, s); }
                    }
                    return `${n} ${q}\n${pula.slice(0, n).join(' ')}\n${out.join('\n')}`;
                };
                return ['1 1\nAla\nDZIEN', '1 3\nAla\nDOCHODZI Ola Ala\nDZIEN\nDZIEN', '2 3\nAla Ola\nODCHODZI Ala\nDZIEN\nDZIEN', '2 4\nAla Ola\nDZIEN\nODCHODZI Ola\nDZIEN\nDZIEN', gen(4, 12, [3, 1, 1]), gen(30, 200, [3, 1, 1]),
                    gen(1000, 3000, [3, 1, 1]), gen(1000, 3000, [1, 1, 1]), gen(10, 3000, [2, 1, 1]), gen(1000, 3000, [5, 1, 0]), gen(1000, 3000, [2, 2, 0])];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length < 2) return 'dane';
                const [n, q] = slowaW(t[0]).map(Number), lista = slowaW(t[1]);
                if (!calk(n, 1, 1000) || !calk(q, 1, 3000) || t.length !== q + 2 || lista.length !== n) return 'dane';
                const ok = (s) => /^[A-Za-z]{1,10}$/.test(s), jest = new Set(lista);
                if (!lista.every(ok) || jest.size !== n) return 'imiona';
                for (const w of t.slice(2)) {
                    const p = slowaW(w);
                    if (p[0] === 'DZIEN' && p.length === 1) continue;
                    if (p[0] === 'ODCHODZI' && p.length === 2 && jest.has(p[1]) && jest.size >= 2) { jest.delete(p[1]); continue; }
                    if (p[0] === 'DOCHODZI' && p.length === 3 && ok(p[1]) && !jest.has(p[1]) && jest.has(p[2])) { jest.add(p[1]); continue; }
                    return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), lista = slowaW(t[1]), out = [];
                let d = 0;
                for (const w of t.slice(2)) {
                    const p = slowaW(w);
                    if (p[0] === 'DZIEN') { out.push(lista[d]); d = (d + 1) % lista.length; } else if (p[0] === 'ODCHODZI') { const j = lista.indexOf(p[1]); lista.splice(j, 1); if (j < d) d--; else if (d === lista.length) d = 0; } else { const j = lista.indexOf(p[2]); lista.splice(j + 1, 0, p[1]); if (j + 1 <= d) d++; }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, q;
    cin >> n >> q;
    list<string> lista;
    for (int i = 0; i < n; i++) {
        string s;
        cin >> s;
        lista.push_back(s);
    }
    auto dyzur = lista.begin();
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "DZIEN") {
            cout << *dyzur << "\n";
            ++dyzur;
            if (dyzur == lista.end()) dyzur = lista.begin();
        } else if (cmd == "ODCHODZI") {
            string s;
            cin >> s;
            auto it = find(lista.begin(), lista.end(), s);
            if (it == dyzur) {
                ++dyzur;
                if (dyzur == lista.end()) dyzur = lista.begin();
            }
            lista.erase(it);
        } else {
            string s, po;
            cin >> s >> po;
            auto it = find(lista.begin(), lista.end(), po);
            lista.insert(next(it), s);
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-b-sito-flawiusza', krok: 9, level: 'latwe',
            title: 'Sito Flawiusza',
            short: 'Rundy skreślania: w pierwszej co druga liczba, w drugiej co trzecia z pozostałych i tak dalej. Na list<int> to pętla z licznikiem i it = l.erase(it) — bez przesuwania reszty, jak przy vectorze.',
            tags: ['usuwanie w pętli: it = erase(it)', 'rundy', 'licznik w obrębie rundy'],
            statement: ['Zapisz liczby od 1 do n w rzędzie. W pierwszej rundzie skreśl co drugą liczbę (drugą, czwartą, szóstą…). W drugiej rundzie skreśl co trzecią z liczb, które zostały — licząc od początku rzędu. W trzeciej — co czwartą z pozostałych, i tak dalej: w k-tej rundzie skreślasz co (k + 1)-szą.',
                'Kończysz, gdy w rzędzie zostało mniej liczb, niż wynosi krok następnej rundy (wtedy ta runda nic by nie skreśliła). Wypisz, ile było rund, ile liczb zostało i jakie to liczby.'],
            input_format: ['Jedna liczba n.'],
            output_format: ['W pierwszym wierszu liczba rund i liczba ocalałych liczb.', 'W drugim wierszu ocalałe liczby po kolei.'],
            constraints: ['1 ≤ n ≤ 1 000 000'],
            examples: [{ input: '20', note: 'Po skreśleniu co drugiej zostaje 1 3 5 7 9 11 13 15 17 19. Co trzecia z nich (5, 11, 17) odpada: 1 3 7 9 13 15 19. Co czwarta (9): 1 3 7 13 15 19. Co piąta (15): 1 3 7 13 19. Teraz krok byłby 6, a liczb jest tylko 5 — koniec po czterech rundach.' }],
            hint: R`list<int> l; z liczbami 1..n. Rundy: for (int k = 2; k <= (int)l.size(); k++) { int licz = 0; for (auto it = l.begin(); it != l.end(); ) { licz++; if (licz % k == 0) it = l.erase(it); else ++it; } rundy++; }. erase zwraca iterator na element za usuniętym — dlatego w tej gałęzi nie robisz ++it.`,
            tests: () => ['1', '2', '3', '4', '20', '100', '1000', '54321', '1000000', '999999', '777777'],
            check: (inp) => { const t = nums(inp); return t.length === 1 && calk(t[0], 1, 1e6) ? null : 'n'; },
            solve: (inp) => {
                const n = nums(inp)[0];
                let a = Array.from({ length: n }, (_, i) => i + 1), rundy = 0;
                for (let k = 2; k <= a.length; k++) { a = a.filter((_, i) => (i + 1) % k !== 0); rundy++; }
                return `${rundy} ${a.length}\n${a.join(' ')}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    list<int> l;
    for (int i = 1; i <= n; i++) l.push_back(i);
    int rundy = 0;
    for (int k = 2; k <= (int)l.size(); k++) {
        int licz = 0;
        for (auto it = l.begin(); it != l.end();) {
            licz++;
            if (licz % k == 0) it = l.erase(it);
            else ++it;
        }
        rundy++;
    }
    cout << rundy << " " << l.size() << "\n";
    for (int x : l) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        // ================================================================ ŚREDNIE
        {
            id: 'li-b-ksiazki-na-polce', krok: 9, level: 'srednie',
            title: 'Półka i stos na biurku',
            short: 'Półka to lista dwukierunkowa ze strażnikami, a stos książek na biurku — zwykły vector (push_back, back, pop_back). Zdjęcie książki to usunięcie z listy w O(1), odłożenie — wstawienie za wskazaną książką.',
            tags: ['lista ze strażnikami + stos', 'wstawianie za y albo na początek (y = 0)', 'wypisywanie stosu od góry'],
            statement: ['Na półce stoi n książek ponumerowanych od 1 do n, w kolejności od lewej. Kasia porządkuje półkę i wykonuje q ruchów:',
                'ZDEJMIJ x — zdejmuje z półki książkę x i kładzie ją na wierzch stosu na biurku; ODLOZ y — bierze książkę z wierzchu stosu i stawia ją na półce tuż za książką y, a jeśli y = 0 — na samym początku półki.',
                'Na koniec wypisz książki na półce od lewej i książki na stosie od góry.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jeden ruch.'],
            output_format: ['W pierwszym wierszu książki na półce od lewej (albo PUSTO).', 'W drugim wierszu książki na stosie od góry (albo PUSTO).'],
            constraints: ['1 ≤ n ≤ 4000', '1 ≤ q ≤ 8000', 'ZDEJMIJ dotyczy książki, która stoi na półce, a ODLOZ — tylko gdy stos nie jest pusty; y = 0 albo y stoi na półce.'],
            examples: [{ input: '5 6\nZDEJMIJ 2\nZDEJMIJ 4\nODLOZ 5\nZDEJMIJ 1\nODLOZ 0\nZDEJMIJ 3', note: 'Po zdjęciu 2 i 4 na stosie leży 4 na 2. Książka 4 wraca na półkę za 5: 1 3 5 4. Książka 1 schodzi z półki i od razu wraca na jej początek. Na koniec zdejmujesz 3: na półce zostaje 1 5 4, a na stosie od góry leżą 3 i 2.' }],
            hint: R`Półka: tablice nast i poprz ze strażnikami 0 i n + 1. Stos: vector<int> stos;. ZDEJMIJ x: wyjmij x z listy (dwa przypisania) i stos.push_back(x);. ODLOZ y: int x = stos.back(); stos.pop_back(); i wstaw x za y — cztery przypisania, jak w części 3. Stos od góry wypisujesz od końca: for (int i = (int)stos.size() - 1; i >= 0; i--).`,
            tests: (r) => {
                const gen = (n, q, w, pPocz) => {
                    const polka = new Worek(), stos = [], out = [];
                    for (let i = 1; i <= n; i++) polka.dodaj(i);
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 0 && !polka.ile) c = 1;
                        if (c === 1 && !stos.length) c = 0;
                        if (c === 0) { const x = polka.los(r); polka.usun(x); stos.push(x); out.push(`ZDEJMIJ ${x}`); } else { const y = !polka.ile || r() < pPocz ? 0 : polka.los(r); polka.dodaj(stos.pop()); out.push(`ODLOZ ${y}`); }
                    }
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['1 1\nZDEJMIJ 1', '1 2\nZDEJMIJ 1\nODLOZ 0', '3 3\nZDEJMIJ 3\nZDEJMIJ 1\nODLOZ 2', gen(6, 12, [1, 1], 0.2), gen(50, 300, [1, 1], 0.2), gen(4000, 8000, [1, 1], 0.1),
                    gen(4000, 8000, [3, 1], 0.3), gen(4000, 8000, [1, 2], 0.05), gen(30, 8000, [1, 1], 0.5), gen(4000, 3000, [1, 0], 0)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 1, 4000) || !calk(q, 1, 8000) || t.length !== q + 1) return 'dane';
                const naPolce = new Uint8Array(n + 1).fill(1), stos = [];
                naPolce[0] = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), a = Number(p[1]);
                    if (p.length !== 2) return 'ruch';
                    if (p[0] === 'ZDEJMIJ' && calk(a, 1, n) && naPolce[a]) { naPolce[a] = 0; stos.push(a); } else if (p[0] === 'ODLOZ' && stos.length && (a === 0 || (calk(a, 1, n) && naPolce[a]))) naPolce[stos.pop()] = 1; else return 'ruch';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n] = slowaW(t[0]).map(Number), L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)), stos = [];
                for (const w of t.slice(1)) { const [c, a] = slowaW(w); if (c === 'ZDEJMIJ') { L.usun(Number(a)); stos.push(Number(a)); } else L.wstawZa(Number(a), stos.pop()); }
                return `${lub(L.kolejnosc())}\n${lub(stos.reverse())}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    vector<int> stos;
    for (int j = 0; j < q; j++) {
        string cmd;
        int a;
        cin >> cmd >> a;
        if (cmd == "ZDEJMIJ") {
            nast[poprz[a]] = nast[a];
            poprz[nast[a]] = poprz[a];
            stos.push_back(a);
        } else {
            int x = stos.back();
            stos.pop_back();
            int z = nast[a];
            nast[a] = x;
            poprz[x] = a;
            nast[x] = z;
            poprz[z] = x;
        }
    }
    if (nast[0] == n + 1) cout << "PUSTO";
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << i << " ";
    cout << "\n";
    if (stos.empty()) cout << "PUSTO";
    for (int i = (int)stos.size() - 1; i >= 0; i--) cout << stos[i] << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-wyscig-pit-stop', krok: 9, level: 'srednie',
            title: 'Wyścig z pit stopami',
            short: 'Cztery ruchy na jednej liście: wyprzedzenie (wyjmij x i wstaw przed poprzednikiem), zjazd do boksu (wyjmij i wstaw przed strażnikiem końca), awaria (wyjmij) i pytanie o poprzednika.',
            tags: ['zamiana z sąsiadem: usuń i wstaw przed', 'przeniesienie na koniec', 'poprz[x] == 0 — prowadzi'],
            statement: ['W wyścigu startuje n samochodów; na początku prowadzi samochód 1, za nim jedzie 2, potem 3 i tak dalej. Sędzia notuje zdarzenia:',
                'WYPRZEDZA x — samochód x wyprzedza samochód jadący tuż przed nim (x nie prowadzi); PIT x — samochód x zjeżdża do boksu i wraca na tor na samym końcu stawki; AWARIA x — samochód x odpada z wyścigu; PRZED x — wypisz numer samochodu jadącego tuż przed x albo 0, jeśli x prowadzi.',
                'Zdarzenia dotyczą tylko samochodów, które jeszcze się ścigają, a na torze zawsze zostaje co najmniej jeden samochód. Na koniec wypisz kolejność samochodów na mecie.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jedno zdarzenie.'],
            output_format: ['Dla każdego PRZED jeden wiersz z numerem samochodu.', 'W ostatnim wierszu kolejność na mecie.'],
            constraints: ['2 ≤ n ≤ 3000', '1 ≤ q ≤ 7000', 'Zdarzeń PRZED jest najwyżej 2000.'],
            examples: [{ input: '5 7\nWYPRZEDZA 3\nPRZED 2\nPIT 1\nAWARIA 4\nPRZED 5\nWYPRZEDZA 1\nPRZED 1', note: 'Po wyprzedzeniu: 1 3 2 4 5, więc przed 2 jedzie 3. Samochód 1 zjeżdża do boksu (3 2 4 5 1), a 4 odpada (3 2 5 1) — przed 5 jedzie 2. Samochód 1 wyprzedza 5: 3 2 1 5.' }],
            hint: R`Lista na tablicach ze strażnikami 0 i K = n + 1 i funkcja wstawZa. WYPRZEDZA x: int y = poprz[x]; wyjmij x i wstawZa(poprz[y], x);. PIT x: wyjmij x i wstawZa(poprz[K], x); — po wyjęciu poprz[K] to nowy ostatni. AWARIA x: tylko wyjmij. PRZED x: cout << poprz[x] — strażnik 0 to dokładnie odpowiedź „nikt”.`,
            tests: (r) => {
                const gen = (n, q, w, maxP = 2000) => {
                    const kol = Array.from({ length: n }, (_, i) => i + 1), out = [];
                    let pytan = 0;
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 0 && kol.length < 2) c = 1;
                        if (c === 2 && kol.length < 2) c = 1;
                        if (c === 3 && pytan >= maxP) c = 1;
                        if (c === 0) { const ix = r.int(1, kol.length - 1); out.push(`WYPRZEDZA ${kol[ix]}`); [kol[ix - 1], kol[ix]] = [kol[ix], kol[ix - 1]]; } else if (c === 1) { const ix = r.int(0, kol.length - 1); out.push(`PIT ${kol[ix]}`); kol.push(kol.splice(ix, 1)[0]); } else if (c === 2) { const ix = r.int(0, kol.length - 1); out.push(`AWARIA ${kol[ix]}`); kol.splice(ix, 1); } else { pytan++; out.push(`PRZED ${r.pick(kol)}`); }
                    }
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['2 1\nPRZED 1', '2 3\nWYPRZEDZA 2\nPRZED 1\nPRZED 2', '3 3\nPIT 3\nAWARIA 1\nPRZED 3', gen(6, 15, [3, 1, 1, 2]), gen(80, 400, [3, 1, 1, 2]), gen(3000, 7000, [4, 1, 1, 2]),
                    gen(3000, 7000, [6, 1, 0.2, 1]), gen(3000, 7000, [1, 3, 1, 1]), gen(3000, 7000, [1, 1, 1, 1]), gen(2, 7000, [3, 1, 0, 1])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 2, 3000) || !calk(q, 1, 7000) || t.length !== q + 1) return 'dane';
                const kol = Array.from({ length: n }, (_, i) => i + 1);
                let pytan = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), x = Number(p[1]), ix = kol.indexOf(x);
                    if (p.length !== 2 || ix < 0) return 'zdarzenie';
                    if (p[0] === 'WYPRZEDZA') { if (ix === 0) return 'prowadzi'; [kol[ix - 1], kol[ix]] = [kol[ix], kol[ix - 1]]; } else if (p[0] === 'PIT') kol.push(kol.splice(ix, 1)[0]); else if (p[0] === 'AWARIA') { if (kol.length < 2) return 'pusto'; kol.splice(ix, 1); } else if (p[0] === 'PRZED') pytan++; else return 'zdarzenie';
                }
                return pytan <= 2000 ? null : 'przed';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n] = slowaW(t[0]).map(Number), L = new Lista(n, Array.from({ length: n }, (_, i) => i + 1)), out = [];
                for (const w of t.slice(1)) {
                    const [c, a] = slowaW(w), x = Number(a);
                    if (c === 'WYPRZEDZA') { const y = L.poprz[x]; L.usun(x); L.wstawPrzed(y, x); } else if (c === 'PIT') { L.usun(x); L.wstawZa(L.ostatni(), x); } else if (c === 'AWARIA') L.usun(x); else out.push(L.poprz[x]);
                }
                out.push(L.kolejnosc().join(' '));
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005];
void wyjmij(int x) {
    nast[poprz[x]] = nast[x];
    poprz[nast[x]] = poprz[x];
}
void wstawZa(int x, int y) {
    int z = nast[x];
    nast[x] = y;
    poprz[y] = x;
    nast[y] = z;
    poprz[z] = y;
}
int main() {
    int n, q;
    cin >> n >> q;
    int K = n + 1;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int j = 0; j < q; j++) {
        string cmd;
        int x;
        cin >> cmd >> x;
        if (cmd == "WYPRZEDZA") {
            int y = poprz[x];
            wyjmij(x);
            wstawZa(poprz[y], x);
        } else if (cmd == "PIT") {
            wyjmij(x);
            wstawZa(poprz[K], x);
        } else if (cmd == "AWARIA") {
            wyjmij(x);
        } else {
            cout << poprz[x] << "\n";
        }
    }
    for (int i = nast[0]; i != K; i = nast[i]) cout << i << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-edytor-schowek', krok: 9, level: 'srednie',
            title: 'Edytor ze schowkiem',
            short: 'Kursor to iterator na list<char>, a schowek — zwykły string. Kopiowanie idzie osobnym iteratorem w prawo, wycinanie — samym kursorem i erase, a wklejanie to insert przed kursorem znak po znaku.',
            tags: ['iterator jako kursor', 'kursor = tekst.erase(kursor)', 'wklejanie przez insert'],
            statement: ['Piszesz w prostym edytorze. Na początku tekst i schowek są puste, a kursor stoi na początku. Polecenia:',
                'PISZ s — wpisuje napis s w miejscu kursora (kursor ląduje za nim); LEWO k i PRAWO k — kursor przesuwa się o k znaków (zatrzymuje się na początku albo na końcu tekstu); KOPIUJ k — kopiuje do schowka k znaków stojących tuż za kursorem (albo wszystkie do końca tekstu, jeśli jest ich mniej), zastępując poprzednią zawartość schowka; WYTNIJ k — to samo, ale skopiowane znaki znikają z tekstu; WKLEJ — wpisuje zawartość schowka w miejscu kursora (kursor ląduje za wklejonym tekstem, a schowek się nie zmienia).',
                'Na koniec wypisz tekst ze znakiem | w miejscu kursora.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Jeden wiersz: tekst ze znakiem | w miejscu kursora.'],
            constraints: ['1 ≤ q ≤ 5000', 'Napisy s mają od 1 do 20 małych liter.', '1 ≤ k ≤ 1000', 'Tekst nigdy nie ma więcej niż 20 000 znaków.'],
            examples: [{ input: '6\nPISZ abcdef\nLEWO 4\nWYTNIJ 2\nPRAWO 1\nWKLEJ\nWKLEJ', note: 'Kursor wraca za ab, a WYTNIJ 2 zabiera cd do schowka: ab|ef. Kursor przechodzi za e (abe|f) i dwa razy wkleja cd: abecdcd|f.' }],
            hint: R`list<char> tekst; auto kursor = tekst.end(); string schowek;. KOPIUJ k: schowek = ""; auto it = kursor; while (k > 0 && it != tekst.end()) { schowek += *it; ++it; k--; }. WYTNIJ k: tak samo, ale idziesz samym kursorem: schowek += *kursor; kursor = tekst.erase(kursor);. WKLEJ: for (char c : schowek) tekst.insert(kursor, c);. Na koniec przejdź po tekście i wypisz | tam, gdzie iterator jest równy kursorowi.`,
            tests: (r) => {
                const gen = (q, w, maxDl = 20000) => {
                    let dl = 0, kur = 0, sch = 0;
                    const out = [];
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 5 && dl + sch > maxDl) c = 1;
                        if (c === 0) { const s = literyLos(r, r.int(1, 20), r.int(2, 26)); if (dl + s.length > maxDl) { const k = r.int(1, 1000); out.push(`LEWO ${k}`); kur = Math.max(0, kur - k); continue; } out.push(`PISZ ${s}`); dl += s.length; kur += s.length; } else if (c === 1) { const k = r.int(1, r() < 0.8 ? 30 : 1000); out.push(`LEWO ${k}`); kur = Math.max(0, kur - k); } else if (c === 2) { const k = r.int(1, r() < 0.8 ? 30 : 1000); out.push(`PRAWO ${k}`); kur = Math.min(dl, kur + k); } else if (c === 3 || c === 4) {
                            const k = r.int(1, r() < 0.7 ? 15 : 1000), ile = Math.min(k, dl - kur);
                            out.push(`${c === 3 ? 'KOPIUJ' : 'WYTNIJ'} ${k}`); sch = ile; if (c === 4) dl -= ile;
                        } else { out.push('WKLEJ'); dl += sch; kur += sch; }
                    }
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nWKLEJ', '2\nPISZ ab\nLEWO 1000', '4\nPISZ abc\nLEWO 2\nWYTNIJ 1000\nWKLEJ', '5\nPISZ xy\nKOPIUJ 3\nLEWO 1\nKOPIUJ 3\nWKLEJ', gen(10, [3, 1, 1, 1, 1, 1]), gen(200, [3, 2, 1, 1, 1, 2]),
                    gen(5000, [3, 2, 1, 1, 1, 2]), gen(5000, [2, 3, 2, 1, 2, 2]), gen(5000, [1, 1, 1, 2, 0, 5]), gen(5000, [4, 1, 1, 0, 3, 1]), gen(5000, [5, 2, 2, 0, 0, 0])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 5000) || t.length !== q + 1) return 'dane';
                let dl = 0, kur = 0, sch = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), k = Number(p[1]);
                    if (p[0] === 'PISZ' && p.length === 2 && /^[a-z]{1,20}$/.test(p[1])) { dl += p[1].length; kur += p[1].length; } else if (p[0] === 'WKLEJ' && p.length === 1) { dl += sch; kur += sch; } else if (p.length === 2 && calk(k, 1, 1000)) {
                        if (p[0] === 'LEWO') kur = Math.max(0, kur - k); else if (p[0] === 'PRAWO') kur = Math.min(dl, kur + k); else if (p[0] === 'KOPIUJ') sch = Math.min(k, dl - kur); else if (p[0] === 'WYTNIJ') { sch = Math.min(k, dl - kur); dl -= sch; } else return 'polecenie';
                    } else return 'polecenie';
                    if (dl > 20000) return 'za dlugi tekst';
                }
                return null;
            },
            solve: (inp) => {
                let tekst = '', kur = 0, sch = '';
                for (const w of linie(inp.trim()).slice(1)) {
                    const p = slowaW(w), k = Number(p[1]);
                    if (p[0] === 'PISZ') { tekst = tekst.slice(0, kur) + p[1] + tekst.slice(kur); kur += p[1].length; } else if (p[0] === 'LEWO') kur = Math.max(0, kur - k); else if (p[0] === 'PRAWO') kur = Math.min(tekst.length, kur + k); else if (p[0] === 'KOPIUJ') sch = tekst.slice(kur, kur + k); else if (p[0] === 'WYTNIJ') { sch = tekst.slice(kur, kur + k); tekst = tekst.slice(0, kur) + tekst.slice(kur + sch.length); } else { tekst = tekst.slice(0, kur) + sch + tekst.slice(kur); kur += sch.length; }
                }
                return `${tekst.slice(0, kur)}|${tekst.slice(kur)}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<char> tekst;
    auto kursor = tekst.end();
    string schowek = "";
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "PISZ") {
            string s;
            cin >> s;
            for (char c : s) tekst.insert(kursor, c);
        } else if (cmd == "WKLEJ") {
            for (char c : schowek) tekst.insert(kursor, c);
        } else {
            int k;
            cin >> k;
            if (cmd == "LEWO") {
                while (k > 0 && kursor != tekst.begin()) {
                    --kursor;
                    k--;
                }
            } else if (cmd == "PRAWO") {
                while (k > 0 && kursor != tekst.end()) {
                    ++kursor;
                    k--;
                }
            } else if (cmd == "KOPIUJ") {
                schowek = "";
                auto it = kursor;
                while (k > 0 && it != tekst.end()) {
                    schowek += *it;
                    ++it;
                    k--;
                }
            } else {
                schowek = "";
                while (k > 0 && kursor != tekst.end()) {
                    schowek += *kursor;
                    kursor = tekst.erase(kursor);
                    k--;
                }
            }
        }
    }
    for (auto it = tekst.begin(); it != tekst.end(); ++it) {
        if (it == kursor) cout << '|';
        cout << *it;
    }
    if (kursor == tekst.end()) cout << '|';
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-kolejka-z-kolegami', krok: 9, level: 'srednie',
            title: 'Kolejka z kolegami',
            short: 'Kolejka drużyn i osobna kolejka w każdej drużynie: vector<list<int>> kol(t + 1) i list<int> druzyny. Nowa osoba dołącza do kolejki swojej drużyny, a drużyna staje na końcu tylko wtedy, gdy nikogo z niej jeszcze nie ma.',
            tags: ['lista list: kolejka drużyn', 'vector<list<int>>', 'pusta drużyna znika z kolejki'],
            statement: ['Do stołówki ustawia się kolejka. Każda z n osób należy do jednej z t drużyn, a w kolejce obowiązuje stara zasada: kto widzi w kolejce kogoś ze swojej drużyny, staje tuż za ostatnią taką osobą. Kto nie widzi nikogo ze swojej drużyny, staje na końcu kolejki. Polecenia:',
                'STAJE x — osoba x staje w kolejce zgodnie z zasadą; WYCHODZI — pierwsza osoba z kolejki dostaje obiad i wychodzi: wypisz jej numer albo PUSTO, jeśli kolejka jest pusta.',
                'STAJE dotyczy tylko osób, których akurat nie ma w kolejce (po obiedzie można ustawić się znowu).'],
            input_format: ['W pierwszym wierszu liczby n i t.', 'W drugim wierszu n liczb: numery drużyn osób 1, 2, …, n.', 'W trzecim wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego WYCHODZI jeden wiersz: numer osoby albo PUSTO.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ t ≤ 1000', '1 ≤ q ≤ 6000'],
            examples: [{ input: '6 3\n1 2 1 3 2 1\n9\nSTAJE 1\nSTAJE 2\nSTAJE 3\nSTAJE 4\nSTAJE 5\nWYCHODZI\nWYCHODZI\nSTAJE 6\nWYCHODZI', note: 'Osoba 3 jest w drużynie 1, więc staje za osobą 1: 1 3 2. Osoba 4 (drużyna 3) staje na końcu, a 5 — za kolegą 2: 1 3 2 5 4. Wychodzą 1 i 3. Osoba 6 nie widzi już nikogo z drużyny 1, więc staje na końcu: 2 5 4 6. Wychodzi 2.' }],
            hint: R`list<int> druzyny; — kolejność drużyn w kolejce, i vector<list<int>> kol(t + 1); — kolejka wewnątrz każdej drużyny. STAJE x: int d = druz[x]; if (kol[d].empty()) druzyny.push_back(d); kol[d].push_back(x);. WYCHODZI: int d = druzyny.front(); wypisz kol[d].front() i zrób pop_front(); jeśli kol[d] opustoszała — druzyny.pop_front();.`,
            tests: (r) => {
                const gen = (n, t, q, w) => {
                    const druz = Array.from({ length: n }, () => r.int(1, t)), poza = new Worek(), kol = new Map(), druzyny = [], out = [];
                    for (let i = 1; i <= n; i++) poza.dodaj(i);
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 0 && !poza.ile) c = 1;
                        if (c === 0) { const x = poza.los(r), d = druz[x - 1]; poza.usun(x); if (!kol.get(d)?.length) { kol.set(d, []); druzyny.push(d); } kol.get(d).push(x); out.push(`STAJE ${x}`); } else {
                            out.push('WYCHODZI');
                            if (druzyny.length) { const d = druzyny[0], x = kol.get(d).shift(); poza.dodaj(x); if (!kol.get(d).length) druzyny.shift(); }
                        }
                    }
                    return `${n} ${t}\n${druz.join(' ')}\n${q}\n${out.join('\n')}`;
                };
                return ['1 1\n1\n1\nWYCHODZI', '2 2\n1 2\n4\nSTAJE 2\nSTAJE 1\nWYCHODZI\nWYCHODZI', '3 1\n1 1 1\n5\nSTAJE 3\nSTAJE 1\nWYCHODZI\nSTAJE 3\nWYCHODZI', gen(8, 3, 20, [3, 2]), gen(100, 10, 400, [3, 2]),
                    gen(5000, 1000, 6000, [3, 2]), gen(5000, 20, 6000, [3, 2]), gen(5000, 3, 6000, [2, 1]), gen(5000, 1000, 6000, [5, 1]), gen(300, 300, 6000, [1, 1]), gen(5000, 1, 6000, [3, 2])];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length < 3) return 'dane';
                const [n, tt] = slowaW(t[0]).map(Number), druz = slowaW(t[1]).map(Number), q = Number(t[2]);
                if (!calk(n, 1, 5000) || !calk(tt, 1, 1000) || druz.length !== n || !druz.every((d) => calk(d, 1, tt)) || !calk(q, 1, 6000) || t.length !== q + 3) return 'dane';
                const wKolejce = new Uint8Array(n + 1), kol = Array.from({ length: tt + 1 }, () => []), druzyny = [];
                for (const w of t.slice(3)) {
                    const p = slowaW(w);
                    if (p[0] === 'STAJE' && p.length === 2) { const x = Number(p[1]); if (!calk(x, 1, n) || wKolejce[x]) return 'staje'; wKolejce[x] = 1; const d = druz[x - 1]; if (!kol[d].length) druzyny.push(d); kol[d].push(x); } else if (p[0] === 'WYCHODZI' && p.length === 1) {
                        if (druzyny.length) { const d = druzyny[0]; wKolejce[kol[d].shift()] = 0; if (!kol[d].length) druzyny.shift(); }
                    } else return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [, tt] = slowaW(t[0]).map(Number), druz = [0, ...slowaW(t[1]).map(Number)], kol = Array.from({ length: tt + 1 }, () => []), druzyny = [], out = [];
                let pocz = 0;
                for (const w of t.slice(3)) {
                    const p = slowaW(w);
                    if (p[0] === 'STAJE') { const x = Number(p[1]), d = druz[x]; if (!kol[d].length) druzyny.push(d); kol[d].push(x); } else if (pocz === druzyny.length) out.push('PUSTO'); else { const d = druzyny[pocz]; out.push(kol[d].shift()); if (!kol[d].length) pocz++; }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int druz[5005];
int main() {
    int n, t;
    cin >> n >> t;
    for (int i = 1; i <= n; i++) cin >> druz[i];
    int q;
    cin >> q;
    list<int> druzyny;
    vector<list<int>> kol(t + 1);
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "STAJE") {
            int x;
            cin >> x;
            int d = druz[x];
            if (kol[d].empty()) druzyny.push_back(d);
            kol[d].push_back(x);
        } else if (druzyny.empty()) {
            cout << "PUSTO\n";
        } else {
            int d = druzyny.front();
            cout << kol[d].front() << "\n";
            kol[d].pop_front();
            if (kol[d].empty()) druzyny.pop_front();
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-b-kolko-rundy', krok: 9, level: 'srednie',
            title: 'Rundy w kółku',
            short: 'W kółku każdy ma dwóch sąsiadów — także gdy zostało dwóch graczy (wtedy to ta sama osoba). Rundy jak w części 7: najpierw zbierasz wszystkich, którzy odpadają, potem ich usuwasz. Najlepszy gracz nigdy nie odpada.',
            tags: ['lista w kółku', 'najpierw zbierz, potem usuń', 'mniej niż obaj sąsiedzi'],
            statement: ['n graczy siedzi w kółku; gracz i ma pᵢ punktów, a za graczem n siedzi znowu gracz 1. Co rundę wszyscy gracze jednocześnie porównują się z obydwoma sąsiadami (tymi, którzy siedzą obok nich na początku rundy): kto ma mniej punktów niż każdy z sąsiadów, odpada. Pozostali przysuwają się do siebie i zaczyna się następna runda.',
                'Gdy w kółku zostało dwóch graczy, każdy z nich ma po obu stronach tę samą osobę, a samotny gracz jest sąsiadem samego siebie. Wypisz, w ilu rundach ktoś odpadł i którzy gracze zostali.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb p₁, …, pₙ.'],
            output_format: ['W pierwszym wierszu liczba rund, w których ktoś odpadł, i liczba graczy, którzy zostali.', 'W drugim wierszu numery tych graczy w kolejności siedzenia, zaczynając od najmniejszego numeru.'],
            constraints: ['1 ≤ n ≤ 4000', '1 ≤ pᵢ ≤ 10⁶'],
            examples: [{ input: '6\n1 3 3 2 5 2', note: 'W pierwszej rundzie odpadają gracz 1 (sąsiedzi mają 2 i 3 punkty) i gracz 4 (sąsiedzi: 3 i 5). Gracz 6 zostaje, bo gracz 1 obok niego ma mniej. W drugiej rundzie gracz 6 siedzi między graczami 5 i 2 — odpada. Gracze 2 i 3 mają po 3 punkty, więc żaden nie ma mniej niż obaj sąsiedzi — koniec.' }],
            hint: R`Kółko na tablicach: nast[i] = i % n + 1, poprz[i % n + 1] = i. Gracz z największą liczbą punktów nigdy nie odpada — od niego (start) zaczynaj każdy obchód: int i = start; do { if (p[i] < p[poprz[i]] && p[i] < p[nast[i]]) odpada.push_back(i); i = nast[i]; } while (i != start);. Potem usuń wszystkich z odpada i oznacz ich w tablicy bool.`,
            tests: (r) => {
                const gen = (n, max) => `${n}\n${r.arr(n, 1, max).join(' ')}`;
                const txt = (t) => `${t.length}\n${t.join(' ')}`;
                return ['1\n5', '2\n3 7', '2\n4 4', '3\n1 2 3', '4\n2 1 2 1', gen(10, 5), gen(100, 3), gen(4000, 1000000), gen(4000, 3), gen(4000, 20), txt(Array.from({ length: 4000 }, (_, i) => i + 1)),
                    txt(Array.from({ length: 4000 }, (_, i) => (i % 2 ? 1 : 2 + (i % 7)))), txt(Array.from({ length: 4000 }, (_, i) => 1 + Math.abs(2000 - i)))];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 4000) || t.length !== n + 1) return 'dane'; return t.slice(1).every((x) => calk(x, 1, 1e6)) ? null : 'punkty'; },
            solve: (inp) => {
                const t = nums(inp), n = t[0];
                let a = Array.from({ length: n }, (_, i) => i + 1), rundy = 0;
                const p = [0, ...t.slice(1)];
                for (;;) {
                    const m = a.length, b = a.filter((x, i) => !(p[x] < p[a[(i + m - 1) % m]] && p[x] < p[a[(i + 1) % m]]));
                    if (b.length === m) break;
                    rundy++;
                    a = b;
                }
                const s = a.indexOf(Math.min(...a));
                return `${rundy} ${a.length}\n${[...a.slice(s), ...a.slice(0, s)].join(' ')}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4005], poprz[4005], p[4005];
bool zostal[4005];
int main() {
    int n;
    cin >> n;
    int start = 1;
    for (int i = 1; i <= n; i++) {
        cin >> p[i];
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
        zostal[i] = true;
        if (p[i] > p[start]) start = i;
    }
    int rundy = 0, ile = n;
    while (true) {
        vector<int> odpada;
        int i = start;
        do {
            if (p[i] < p[poprz[i]] && p[i] < p[nast[i]]) odpada.push_back(i);
            i = nast[i];
        } while (i != start);
        if (odpada.empty()) break;
        rundy++;
        for (int x : odpada) {
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
            zostal[x] = false;
            ile--;
        }
    }
    cout << rundy << " " << ile << "\n";
    int pierwszy = 1;
    while (!zostal[pierwszy]) pierwszy++;
    int i = pierwszy;
    do {
        cout << i << " ";
        i = nast[i];
    } while (i != pierwszy);
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-krzywy-plot', krok: 9, level: 'srednie',
            title: 'Krzywy płot',
            short: 'Liczysz sumę |różnic| wysokości sąsiednich sztachet i poprawiasz ją przy każdej zmianie: przy wyjęciu, wstawieniu i zmianie wysokości zmieniają się tylko pary przy jednej sztachecie.',
            tags: ['aktualizacja przyrostowa', 'wyjęcie, wstawienie i zmiana', 'strażnicy nie tworzą par'],
            statement: ['Płot składa się z n sztachet stojących w rzędzie, ponumerowanych od 1 do n; sztacheta i ma wysokość hᵢ. Krzywizna płotu to suma |h_a − h_b| po wszystkich parach sąsiednich sztachet. Stolarz wykonuje q poleceń:',
                'WYJMIJ x — sztacheta x zostaje wyjęta, a sąsiednie dosuwają się do siebie; WSTAW y h — nowa sztacheta o wysokości h (dostaje kolejny numer: n + 1, n + 2, …) staje tuż za sztachetą y, a jeśli y = 0 — na początku płotu; ZMIEN x h — sztacheta x zostaje przycięta albo wymieniona i ma teraz wysokość h.',
                'Po każdym poleceniu wypisz krzywiznę płotu (0, jeśli płot ma mniej niż dwie sztachety).'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n wysokości h₁, …, hₙ.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['q wierszy: krzywizna płotu po kolejnych poleceniach.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2000', 'Wysokości są od 1 do 10⁶.', 'Polecenia dotyczą tylko sztachet, które stoją w płocie (y = 0 też jest dozwolone).'],
            examples: [{ input: '4 4\n3 7 4 4\nWYJMIJ 2\nWSTAW 0 6\nZMIEN 3 1\nWSTAW 4 9', note: 'Na starcie krzywizna to 4 + 3 + 0 = 7. Po wyjęciu siódemki: 3 4 4, krzywizna 1. Sztacheta 5 (wysokość 6) staje na początku: 6 3 4 4 — krzywizna 4. Sztacheta 3 ma teraz wysokość 1: 6 3 1 4 — krzywizna 8. Sztacheta 6 (wysokość 9) staje za sztachetą 4, na końcu: 13.' }],
            hint: R`long long roz(int a, int b) { if (a == 0 || b == K) return 0; return abs(h[a] - h[b]); } — przy strażniku nie ma pary. WYJMIJ x: suma -= roz(L, x) + roz(x, P); suma += roz(L, P);. WSTAW y h: int P = nast[y]; suma -= roz(y, P); wstaw nową za y; suma += roz(y, nowa) + roz(nowa, P);. ZMIEN x h: odejmij obie pary przy x, zmień h[x] i dodaj je z powrotem. K = n + q + 1, a suma może przekroczyć zakres int.`,
            tests: (r) => {
                const gen = (n, q, w, maxH) => {
                    const stoi = new Worek(), out = [];
                    for (let i = 1; i <= n; i++) stoi.dodaj(i);
                    let nowy = n;
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c !== 1 && !stoi.ile) c = 1;
                        if (c === 0) { const x = stoi.los(r); stoi.usun(x); out.push(`WYJMIJ ${x}`); } else if (c === 1) { const y = !stoi.ile || r() < 0.1 ? 0 : stoi.los(r); stoi.dodaj(++nowy); out.push(`WSTAW ${y} ${r.int(1, maxH)}`); } else out.push(`ZMIEN ${stoi.los(r)} ${r.int(1, maxH)}`);
                    }
                    return `${n} ${q}\n${r.arr(n, 1, maxH).join(' ')}\n${out.join('\n')}`;
                };
                return ['1 1\n5\nWYJMIJ 1', '1 3\n5\nWSTAW 0 8\nWSTAW 1 2\nZMIEN 2 9', '2 2\n1 1000000\nZMIEN 1 1000000\nWYJMIJ 2', gen(5, 10, [1, 1, 1], 10), gen(100, 200, [1, 1, 1], 1000),
                    gen(5000, 2000, [1, 1, 1], 1000000), gen(5000, 2000, [3, 1, 1], 1000000), gen(5000, 2000, [1, 3, 1], 1000000), gen(5000, 2000, [0, 0, 1], 1000000), gen(3, 2000, [1, 1, 2], 1000000), gen(5000, 2000, [1, 1, 1], 3)];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length < 2) return 'dane';
                const [n, q] = slowaW(t[0]).map(Number), hh = slowaW(t[1]).map(Number);
                if (!calk(n, 1, 5000) || !calk(q, 1, 2000) || hh.length !== n || !hh.every((x) => calk(x, 1, 1e6)) || t.length !== q + 2) return 'dane';
                const stoi = new Uint8Array(n + q + 2).fill(1, 1, n + 1);
                let nowy = n;
                for (const w of t.slice(2)) {
                    const p = slowaW(w), a = Number(p[1]), b = Number(p[2]);
                    if (p[0] === 'WYJMIJ' && p.length === 2 && calk(a, 1, nowy) && stoi[a]) stoi[a] = 0; else if (p[0] === 'WSTAW' && p.length === 3 && (a === 0 || (calk(a, 1, nowy) && stoi[a])) && calk(b, 1, 1e6)) stoi[++nowy] = 1; else if (p[0] === 'ZMIEN' && p.length === 3 && calk(a, 1, nowy) && stoi[a] && calk(b, 1, 1e6)) continue; else return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number), h = [0, ...slowaW(t[1]).map(Number)], L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)), out = [];
                let nowy = n;
                const krzywizna = () => { let s = 0; for (let i = L.nast[0]; i !== L.K && L.nast[i] !== L.K; i = L.nast[i]) s += Math.abs(h[i] - h[L.nast[i]]); return s; };
                for (const w of t.slice(2)) {
                    const p = slowaW(w), a = Number(p[1]), b = Number(p[2]);
                    if (p[0] === 'WYJMIJ') L.usun(a); else if (p[0] === 'WSTAW') { h[++nowy] = b; L.wstawZa(a, nowy); } else h[a] = b;
                    out.push(krzywizna());
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int K;
int nast[7005], poprz[7005];
long long h[7005];
long long roz(int a, int b) {
    if (a == 0 || b == K) return 0;
    return abs(h[a] - h[b]);
}
int main() {
    int n, q;
    cin >> n >> q;
    K = n + q + 1;
    for (int i = 1; i <= n; i++) cin >> h[i];
    for (int i = 0; i < n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    nast[n] = K;
    poprz[K] = n;
    long long suma = 0;
    for (int i = 1; i < n; i++) suma += roz(i, i + 1);
    int nowy = n;
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "WYJMIJ") {
            int x;
            cin >> x;
            int L = poprz[x], P = nast[x];
            suma -= roz(L, x) + roz(x, P);
            suma += roz(L, P);
            nast[L] = P;
            poprz[P] = L;
        } else if (cmd == "WSTAW") {
            int y;
            long long wys;
            cin >> y >> wys;
            nowy++;
            h[nowy] = wys;
            int P = nast[y];
            suma -= roz(y, P);
            nast[y] = nowy;
            poprz[nowy] = y;
            nast[nowy] = P;
            poprz[P] = nowy;
            suma += roz(y, nowy) + roz(nowy, P);
        } else {
            int x;
            long long wys;
            cin >> x >> wys;
            int L = poprz[x], P = nast[x];
            suma -= roz(L, x) + roz(x, P);
            h[x] = wys;
            suma += roz(L, x) + roz(x, P);
        }
        cout << suma << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-b-maks-roznica-sasiadow', krok: 9, level: 'srednie',
            title: 'Największy skok',
            short: 'Lista z usuwaniem i wstawianiem plus multiset różnic między sąsiadami. Każda zmiana zabiera z multisetu stare pary (po jednym wystąpieniu: erase(find(…))) i dokłada nowe, a największy skok to *rbegin().',
            tags: ['multiset różnic sąsiadów', 'usuwanie i wstawianie', 'erase(find(d)) — jedno wystąpienie'],
            statement: ['Ciąg składa się z n liczb ponumerowanych od 1 do n (w tej kolejności). Wykonujesz q poleceń:',
                'USUN x — element numer x znika z ciągu; WSTAW y v — nowy element o wartości v (dostaje kolejny numer: n + 1, n + 2, …) staje tuż za elementem y, a jeśli y = 0 — na początku ciągu.',
                'Skok to |a − b| dla dwóch sąsiednich elementów ciągu. Po każdym poleceniu wypisz największy skok w ciągu (0, jeśli ciąg ma mniej niż dwa elementy).'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n liczb — wartości elementów.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['q wierszy: największy skok po kolejnych poleceniach.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ q ≤ 2500', 'Wartości są od 0 do 10⁶.', 'Polecenia dotyczą tylko elementów, które są w ciągu (y = 0 też jest dozwolone).'],
            examples: [{ input: '5 4\n4 9 2 6 3\nUSUN 2\nWSTAW 0 10\nUSUN 4\nWSTAW 1 15', note: 'Po usunięciu dziewiątki zostaje 4 2 6 3 — największy skok to 4 (z 2 na 6). Dziesiątka na początku daje skok 6 (10 4 2 6 3). Po usunięciu szóstki (element 4) zostaje 10 4 2 3 — dalej 6. Na koniec 15 staje za elementem 1, czyli czwórką: 10 4 15 2 3, a największy skok to 13.' }],
            hint: R`multiset<int> s; — na start wstaw różnice wszystkich sąsiednich par. Pomocnicze funkcje biorą multiset przez referencję: void dodaj(multiset<int>& s, int a, int b) { if (a != 0 && b != K) s.insert(abs(v[a] - v[b])); } i podobna zabierz z s.erase(s.find(…)). USUN x: zabierz (L, x) i (x, P), dodaj (L, P). WSTAW y v: zabierz (y, P), dodaj (y, nowy) i (nowy, P). Wynik: s.empty() ? 0 : *s.rbegin().`,
            tests: (r) => {
                const gen = (n, q, w, maxV) => {
                    const jest = new Worek(), out = [];
                    for (let i = 1; i <= n; i++) jest.dodaj(i);
                    let nowy = n;
                    for (let i = 0; i < q; i++) {
                        let c = losWaga(r, w);
                        if (c === 0 && !jest.ile) c = 1;
                        if (c === 0) { const x = jest.los(r); jest.usun(x); out.push(`USUN ${x}`); } else { const y = !jest.ile || r() < 0.1 ? 0 : jest.los(r); jest.dodaj(++nowy); out.push(`WSTAW ${y} ${r.int(0, maxV)}`); }
                    }
                    return `${n} ${q}\n${r.arr(n, 0, maxV).join(' ')}\n${out.join('\n')}`;
                };
                return ['1 1\n5\nUSUN 1', '1 2\n5\nWSTAW 0 9\nWSTAW 0 0', '3 2\n0 1000000 0\nUSUN 2\nUSUN 1', gen(5, 10, [1, 1], 20), gen(100, 200, [1, 1], 1000), gen(5000, 2500, [1, 1], 1000000),
                    gen(5000, 2500, [3, 1], 1000000), gen(5000, 2500, [1, 3], 1000000), gen(2500, 2500, [1, 0], 1000000), gen(5000, 2500, [1, 1], 5), gen(4, 2500, [1, 1], 1000000)];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length < 2) return 'dane';
                const [n, q] = slowaW(t[0]).map(Number), v = slowaW(t[1]).map(Number);
                if (!calk(n, 1, 5000) || !calk(q, 1, 2500) || v.length !== n || !v.every((x) => calk(x, 0, 1e6)) || t.length !== q + 2) return 'dane';
                const jest = new Uint8Array(n + q + 2).fill(1, 1, n + 1);
                let nowy = n;
                for (const w of t.slice(2)) {
                    const p = slowaW(w), a = Number(p[1]);
                    if (p[0] === 'USUN' && p.length === 2 && calk(a, 1, nowy) && jest[a]) jest[a] = 0; else if (p[0] === 'WSTAW' && p.length === 3 && (a === 0 || (calk(a, 1, nowy) && jest[a])) && calk(Number(p[2]), 0, 1e6)) jest[++nowy] = 1; else return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number), v = [0, ...slowaW(t[1]).map(Number)], L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)), out = [];
                let nowy = n;
                for (const w of t.slice(2)) {
                    const p = slowaW(w), a = Number(p[1]);
                    if (p[0] === 'USUN') L.usun(a); else { v[++nowy] = Number(p[2]); L.wstawZa(a, nowy); }
                    let m = 0;
                    for (let i = L.nast[0]; i !== L.K && L.nast[i] !== L.K; i = L.nast[i]) m = Math.max(m, Math.abs(v[i] - v[L.nast[i]]));
                    out.push(m);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int K;
int nast[7505], poprz[7505], v[7505];
void dodaj(multiset<int>& s, int a, int b) {
    if (a != 0 && b != K) s.insert(abs(v[a] - v[b]));
}
void zabierz(multiset<int>& s, int a, int b) {
    if (a != 0 && b != K) s.erase(s.find(abs(v[a] - v[b])));
}
int main() {
    int n, q;
    cin >> n >> q;
    K = n + q + 1;
    for (int i = 1; i <= n; i++) cin >> v[i];
    for (int i = 0; i < n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    nast[n] = K;
    poprz[K] = n;
    multiset<int> s;
    for (int i = 1; i < n; i++) dodaj(s, i, i + 1);
    int nowy = n;
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "USUN") {
            int x;
            cin >> x;
            int L = poprz[x], P = nast[x];
            zabierz(s, L, x);
            zabierz(s, x, P);
            dodaj(s, L, P);
            nast[L] = P;
            poprz[P] = L;
        } else {
            int y;
            cin >> y;
            nowy++;
            cin >> v[nowy];
            int P = nast[y];
            zabierz(s, y, P);
            nast[y] = nowy;
            poprz[nowy] = y;
            nast[nowy] = P;
            poprz[P] = nowy;
            dodaj(s, y, nowy);
            dodaj(s, nowy, P);
        }
        cout << (s.empty() ? 0 : *s.rbegin()) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-b-najblizsza-wartosc', krok: 9, level: 'srednie',
            title: 'Najbardziej podobny pomiar',
            short: 'Sztuczka „od końca”: ułóż numery pomiarów w listę według wartości, a potem usuwaj je od ostatniego pomiaru do drugiego. W chwili usuwania i sąsiedzi na liście to najbliższe wartości wśród wcześniejszych pomiarów.',
            tags: ['lista posortowana po wartościach', 'usuwanie od końca', 'sąsiedzi = najbliższe wartości'],
            statement: ['Stacja pogodowa zapisała n pomiarów; i-ty pomiar to liczba aᵢ. Dla każdego pomiaru od drugiego do ostatniego synoptyk szuka najbardziej podobnego wcześniejszego pomiaru, czyli takiego j < i, dla którego |aᵢ − aⱼ| jest najmniejsze. Tę najmniejszą różnicę nazwijmy dᵢ.',
                'Pomiary dostajesz z generatora: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m, a aᵢ = xᵢ. Wypisz sumę d₂ + d₃ + … + dₙ. Iloczyn xᵢ₋₁ · a licz w long long.'],
            input_format: ['Jeden wiersz: liczby n, s, a, b, m.'],
            output_format: ['Jedna liczba — suma najmniejszych różnic.'],
            constraints: ['2 ≤ n ≤ 500 000', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '6 1 13 29 40', note: 'Generator daje pomiary 1 2 15 24 21 22. Najbliższe wcześniejsze wartości: dla 2 — 1 (różnica 1), dla 15 — 2 (13), dla 24 — 15 (9), dla 21 — 24 (3), a dla 22 — 21 (1). Suma: 1 + 13 + 9 + 3 + 1 = 27.' }],
            hint: R`vector<pair<long long, int>> t; z parami {a[i], i}, posortuj i połącz numery w listę w tej kolejności (strażnicy 0 i n + 1). Teraz idź od i = n do i = 2: int L = poprz[i], P = nast[i]; — na liście są tylko pomiary 1..i, więc L i P to najbliższe wartości wśród wcześniejszych pomiarów. d = min(a[i] − a[L], a[P] − a[i]) (pomiń stronę ze strażnikiem), dodaj do sumy i usuń i z listy.`,
            tests: (r) => {
                const los = (n, m) => `${n} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['2 0 0 0 1', '2 5 1 1 10', '3 7 3 2 11', '5 1 2 0 1000000000', los(10, 100), los(1000, 1000000), los(500000, 1000000000), los(500000, 1000), '500000 0 1 1 1000000000', '500000 999999999 1 999999999 1000000000', los(300000, 7), '500000 1 1 0 2'];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 5) return 'dane'; const [n, s, a, b, m] = t; return calk(n, 2, 500000) && calk(m, 1, 1e9) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => {
                const [n, s, a, b, m] = nums(inp), x = ciag(n, s, a, b, m), v = new Float64Array(n + 1);
                for (let i = 1; i <= n; i++) v[i] = x[i - 1];
                const kol = Array.from({ length: n }, (_, i) => i + 1).sort((i, j) => v[i] - v[j] || i - j);
                const L = new Lista(n, kol);
                let suma = 0;
                for (let i = n; i >= 2; i--) {
                    const l = L.poprz[i], p = L.nast[i];
                    let d = Infinity;
                    if (l !== 0) d = v[i] - v[l];
                    if (p !== L.K) d = Math.min(d, v[p] - v[i]);
                    suma += d;
                    L.usun(i);
                }
                if (!Number.isSafeInteger(suma)) throw new Error('suma poza zakresem');
                return String(suma);
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 500005;
int nast[N], poprz[N];
long long a[N];
int main() {
    long long n, s, A, B, m;
    cin >> n >> s >> A >> B >> m;
    long long x = s;
    vector<pair<long long, int>> t;
    for (int i = 1; i <= n; i++) {
        if (i > 1) x = (x * A + B) % m;
        a[i] = x;
        t.push_back({a[i], i});
    }
    sort(t.begin(), t.end());
    int ost = 0;
    for (auto [w, i] : t) {
        nast[ost] = i;
        poprz[i] = ost;
        ost = i;
    }
    nast[ost] = n + 1;
    poprz[n + 1] = ost;
    long long suma = 0;
    for (int i = n; i >= 2; i--) {
        int L = poprz[i], P = nast[i];
        long long d = LLONG_MAX;
        if (L != 0) d = a[i] - a[L];
        if (P != n + 1) d = min(d, a[P] - a[i]);
        suma += d;
        nast[L] = P;
        poprz[P] = L;
    }
    cout << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-sortownia-paczek', krok: 9, level: 'srednie',
            title: 'Sortownia paczek',
            short: 'Każda taśma to lista w kółku z własnym strażnikiem na wspólnych tablicach. Zwrot paczki to dwa przypisania (nie musisz wiedzieć, na której taśmie leży), a przekierowanie całej taśmy — kilka przypisań, bez przenoszenia paczek po jednej.',
            tags: ['strażnik każdej taśmy', 'doklejanie całej listy w O(1)', 'usuwanie bez szukania listy'],
            statement: ['W sortowni działa k taśm ponumerowanych od 1 do k. Polecenia:',
                'PACZKA c — nowa paczka (dostaje kolejny numer: 1, 2, 3, …) trafia na koniec taśmy c; ZWROT x — paczka x zostaje zdjęta z taśmy, na której akurat leży; PRZEKIERUJ c d — taśma c się psuje i wszystkie jej paczki (w tej samej kolejności) trafiają na koniec taśmy d; ODJAZD c — ciężarówka zabiera wszystkie paczki z taśmy c: wypisz ich numery po kolei albo PUSTO, jeśli taśma jest pusta.',
                'ZWROT dotyczy tylko paczek, które leżą na którejś taśmie.'],
            input_format: ['W pierwszym wierszu liczby k i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego ODJAZD jeden wiersz: numery paczek albo PUSTO.'],
            constraints: ['1 ≤ k ≤ 1000', '1 ≤ q ≤ 7000', 'Poleceń PACZKA jest najwyżej 3000, a ODJAZD — najwyżej 1000.', 'W PRZEKIERUJ c ≠ d.'],
            examples: [{ input: '3 10\nPACZKA 1\nPACZKA 2\nPACZKA 1\nPACZKA 3\nPRZEKIERUJ 1 3\nZWROT 4\nPACZKA 1\nODJAZD 3\nODJAZD 2\nODJAZD 3', note: 'Paczki 1 i 3 leżą na taśmie 1, paczka 2 na taśmie 2, a 4 na taśmie 3. Po przekierowaniu na taśmie 3 jest 4 1 3, a po zwrocie czwórki — 1 3. Paczka 5 trafia na pustą już taśmę 1. Pierwsza ciężarówka zabiera 1 i 3, druga — paczkę 2, a trzecia odjeżdża pusta.' }],
            hint: R`const int S = 3000; — paczki to węzły 1..3000, a strażnik taśmy c to węzeł S + c; pusta taśma to kółko z samego strażnika: nast[S + c] = poprz[S + c] = S + c. PRZEKIERUJ c d: jeśli c niepusta, to int a = nast[sc], z = poprz[sc], ost = poprz[sd]; nast[ost] = a; poprz[a] = ost; nast[z] = sd; poprz[sd] = z; i na koniec wyczyść taśmę c. ODJAZD c: wypisz kółko od nast[sc] do sc i też je wyczyść.`,
            tests: (r) => {
                const gen = (k, q, w) => {
                    const tas = Array.from({ length: k + 1 }, () => []), gdzie = new Map(), lezy = new Worek(), out = [];
                    let nr = 0, odj = 0;
                    for (let i = 0; i < q - 1; i++) {
                        let c = losWaga(r, w);
                        if (c === 0 && nr >= 3000) c = 2;
                        if (c === 1 && !lezy.ile) c = 3;
                        if (c === 2 && k < 2) c = 3;
                        if (c === 3 && odj >= 999) c = 2;
                        if (c === 2 && k < 2) { out.push(`PACZKA 1`); continue; }
                        if (c === 0) { const t = r.int(1, k); nr++; tas[t].push(nr); gdzie.set(nr, t); lezy.dodaj(nr); out.push(`PACZKA ${t}`); } else if (c === 1) { const x = lezy.los(r), t = gdzie.get(x); lezy.usun(x); tas[t].splice(tas[t].indexOf(x), 1); out.push(`ZWROT ${x}`); } else if (c === 2) {
                            const a = r.int(1, k); let b; do { b = r.int(1, k); } while (b === a);
                            for (const x of tas[a]) gdzie.set(x, b);
                            tas[b].push(...tas[a]); tas[a] = []; out.push(`PRZEKIERUJ ${a} ${b}`);
                        } else { const t = r.int(1, k); odj++; for (const x of tas[t]) lezy.usun(x); tas[t] = []; out.push(`ODJAZD ${t}`); }
                    }
                    let naj = 1;
                    for (let t = 2; t <= k; t++) if (tas[t].length > tas[naj].length) naj = t;
                    out.push(`ODJAZD ${naj}`);
                    return `${k} ${q}\n${out.join('\n')}`;
                };
                return ['1 1\nODJAZD 1', '1 3\nPACZKA 1\nPACZKA 1\nODJAZD 1', '2 5\nPACZKA 2\nPRZEKIERUJ 2 1\nPACZKA 2\nZWROT 1\nODJAZD 1', gen(3, 15, [3, 1, 1, 1]), gen(10, 300, [3, 1, 1, 1]),
                    gen(1000, 7000, [3, 1, 2, 1]), gen(5, 7000, [3, 1, 2, 1]), gen(50, 7000, [2, 2, 3, 1]), gen(1000, 6000, [5, 0, 1, 1]), gen(2, 7000, [3, 1, 3, 1]), gen(300, 7000, [4, 3, 1, 1])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [k, q] = slowaW(t[0]).map(Number); if (!calk(k, 1, 1000) || !calk(q, 1, 7000) || t.length !== q + 1) return 'dane';
                const lezy = new Set(), tas = Array.from({ length: k + 1 }, () => new Set());
                let nr = 0, odj = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), a = Number(p[1]), b = Number(p[2]);
                    if (p[0] === 'PACZKA' && p.length === 2 && calk(a, 1, k)) { nr++; lezy.add(nr); tas[a].add(nr); } else if (p[0] === 'ZWROT' && p.length === 2 && lezy.has(a)) { lezy.delete(a); for (const s of tas) s.delete(a); } else if (p[0] === 'PRZEKIERUJ' && p.length === 3 && calk(a, 1, k) && calk(b, 1, k) && a !== b) { for (const x of tas[a]) tas[b].add(x); tas[a].clear(); } else if (p[0] === 'ODJAZD' && p.length === 2 && calk(a, 1, k)) { odj++; for (const x of tas[a]) lezy.delete(x); tas[a].clear(); } else return 'polecenie';
                }
                return nr <= 3000 && odj <= 1000 ? null : 'limity';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [k] = slowaW(t[0]).map(Number), tas = Array.from({ length: k + 1 }, () => []), gdzie = new Map(), out = [];
                let nr = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), a = Number(p[1]), b = Number(p[2]);
                    if (p[0] === 'PACZKA') { tas[a].push(++nr); gdzie.set(nr, a); } else if (p[0] === 'ZWROT') { const s = tas[gdzie.get(a)]; s.splice(s.indexOf(a), 1); } else if (p[0] === 'PRZEKIERUJ') { for (const x of tas[a]) gdzie.set(x, b); tas[b].push(...tas[a]); tas[a] = []; } else { out.push(lub(tas[a])); tas[a] = []; }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int S = 3000;
int nast[S + 1005], poprz[S + 1005];
int main() {
    int k, q;
    cin >> k >> q;
    for (int c = 1; c <= k; c++) nast[S + c] = poprz[S + c] = S + c;
    int nr = 0;
    for (int j = 0; j < q; j++) {
        string cmd;
        cin >> cmd;
        if (cmd == "PACZKA") {
            int c;
            cin >> c;
            nr++;
            int s = S + c, ost = poprz[s];
            nast[ost] = nr;
            poprz[nr] = ost;
            nast[nr] = s;
            poprz[s] = nr;
        } else if (cmd == "ZWROT") {
            int x;
            cin >> x;
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
        } else if (cmd == "PRZEKIERUJ") {
            int c, d;
            cin >> c >> d;
            int sc = S + c, sd = S + d;
            if (nast[sc] == sc) continue;
            int a = nast[sc], z = poprz[sc], ost = poprz[sd];
            nast[ost] = a;
            poprz[a] = ost;
            nast[z] = sd;
            poprz[sd] = z;
            nast[sc] = poprz[sc] = sc;
        } else {
            int c;
            cin >> c;
            int s = S + c;
            if (nast[s] == s) cout << "PUSTO";
            for (int i = nast[s]; i != s; i = nast[i]) cout << i << " ";
            cout << "\n";
            nast[s] = poprz[s] = s;
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-b-sortowanie-pozycyjne', krok: 9, level: 'srednie',
            title: 'Sortowanie pozycyjne',
            short: 'Dziesięć kubełków-list, po jednym na cyfrę. W każdym przebiegu rozkładasz liczby po kubełkach według jednej cyfry (od jedności), zachowując ich kolejność, i sklejasz kubełki od 0 do 9 splice’em.',
            tags: ['10 kubełków: vector<list<int>>', 'splice pojedynczego elementu', 'przebieg na każdą cyfrę'],
            statement: ['Sortowanie pozycyjne porządkuje liczby bez porównywania ich ze sobą. W pierwszym przebiegu rozkładasz liczby (w obecnej kolejności) do 10 kubełków według cyfry jedności, a potem zbierasz je z powrotem: najpierw wszystkie z kubełka 0, potem z kubełka 1 i tak dalej. W drugim przebiegu robisz to samo według cyfry dziesiątek, w trzecim — setek…',
                'Przebiegów jest tyle, ile cyfr ma największa liczba (dla liczb jednocyfrowych — jeden). Liczba, która nie ma danej cyfry, ma na tym miejscu zero. Wypisz ciąg po każdym przebiegu — po ostatnim będzie posortowany.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['Tyle wierszy, ile przebiegów: ciąg po kolejnych przebiegach.'],
            constraints: ['1 ≤ n ≤ 500', 'Liczby są od 0 do 999 999.'],
            examples: [{ input: '6\n312 5 47 130 9 41', note: 'Według jedności: 130 41 312 5 47 9 (kubełki 0, 1, 2, 5, 7, 9). Według dziesiątek: 5 9 312 130 41 47 — piątka i dziewiątka mają tu zero, a 41 i 47 zostają w tej kolejności, w jakiej wpadły do kubełka 4. Według setek: 5 9 41 47 130 312.' }],
            hint: R`list<int> ciag; i int dzielnik = 1;. Przebieg: vector<list<int>> kub(10); while (!ciag.empty()) { auto it = ciag.begin(); int c = (*it / dzielnik) % 10; kub[c].splice(kub[c].end(), ciag, it); } for (int c = 0; c < 10; c++) ciag.splice(ciag.end(), kub[c]);. Potem wypisz ciąg i pomnóż dzielnik przez 10.`,
            tests: (r) => {
                const gen = (n, max) => `${n}\n${r.arr(n, 0, max).join(' ')}`;
                const mieszane = (n) => `${n}\n${Array.from({ length: n }, () => r.int(0, 10 ** r.int(1, 6) - 1)).join(' ')}`;
                return ['1\n0', '1\n999999', '3\n7 3 5', '4\n10 1 100 0', gen(8, 999), gen(50, 99), gen(500, 999999), gen(500, 9), mieszane(500), gen(500, 1000), mieszane(300), `5\n${[5, 50, 500, 5000, 50000].join(' ')}`];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 500) || t.length !== n + 1) return 'dane'; return t.slice(1).every((x) => calk(x, 0, 999999)) ? null : 'liczby'; },
            solve: (inp) => {
                const t = nums(inp);
                let a = t.slice(1), dz = 1;
                const prz = String(Math.max(...a)).length, out = [];
                for (let p = 0; p < prz; p++) {
                    const kub = Array.from({ length: 10 }, () => []);
                    for (const x of a) kub[Math.floor(x / dz) % 10].push(x);
                    a = kub.flat();
                    out.push(a.join(' '));
                    dz *= 10;
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    list<int> ciag;
    int mx = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        ciag.push_back(x);
        mx = max(mx, x);
    }
    int przebiegi = 1;
    while (mx >= 10) {
        mx /= 10;
        przebiegi++;
    }
    int dzielnik = 1;
    for (int p = 0; p < przebiegi; p++) {
        vector<list<int>> kub(10);
        while (!ciag.empty()) {
            auto it = ciag.begin();
            int c = (*it / dzielnik) % 10;
            kub[c].splice(kub[c].end(), ciag, it);
        }
        for (int c = 0; c < 10; c++) ciag.splice(ciag.end(), kub[c]);
        for (int x : ciag) cout << x << " ";
        cout << "\n";
        dzielnik *= 10;
    }
    return 0;
}`,
        },
        // ───────────────────────── TRUDNE ─────────────────────────
        {
            id: 'li-b-najdluzsza-seria', krok: 9, level: 'trudne',
            title: 'Lampki na choince',
            short: 'Sztuczka „od końca”: przepalone lampki trzymaj na liście posortowanej po miejscu na sznurze i „naprawiaj” je od ostatniej. Każda naprawa skleja dwie przerwy w jedną, więc najdłuższa seria tylko rośnie — wystarczy jedna zmienna.',
            tags: ['usuwanie od końca', 'lista posortowana po pozycji', 'przerwa między sąsiadami'],
            statement: ['Na choince wisi sznur n lampek ponumerowanych od 1 do n — na początku wszystkie świecą. Potem lampki przepalają się po kolei: w j-tej sekundzie (j = 1, 2, …, q) przepala się lampka numer pⱼ = ((j · k + c) mod n) + 1. Gwarantujemy, że NWD(k, n) = 1 — dzięki temu te numery są różne.',
                'Po każdym przepaleniu mama pyta, ile lampek liczy najdłuższa seria świecących lampek, które wiszą tuż obok siebie (gdy nic już nie świeci — 0). Wypisz sumę tych q odpowiedzi.',
                'Uwaga: n może wynosić aż miliard, więc tablica na wszystkie lampki nie wchodzi w grę — ale przepalonych lampek jest najwyżej q. Iloczyn j · k licz w long long.'],
            input_format: ['Jeden wiersz: liczby n, q, k i c.'],
            output_format: ['Jedna liczba — suma najdłuższych serii po kolejnych przepaleniach.'],
            constraints: ['1 ≤ n ≤ 10⁹', '1 ≤ q ≤ min(n, 1 000 000)', '0 ≤ k, c < n', 'NWD(k, n) = 1 (przy n = 1 jest k = 0)'],
            examples: [{ input: '10 4 3 2', note: 'Przepalają się kolejno lampki 6, 9, 2 i 5. Po pierwszym przepaleniu najdłuższa seria to lampki 1–5 (5 lampek), po drugim nadal 1–5 (5), po trzecim 3–5 (3), a po czwartym 3–4 albo 7–8 (2). Suma: 5 + 5 + 3 + 2 = 15.' }],
            hint: R`Policz wszystkie pⱼ, posortuj pary {pⱼ, j} i połącz numery j w listę w kolejności na sznurze. Strażnikom daj pozycje poz[0] = 0 i poz[q + 1] = n + 1. Stan po q przepaleniach to przerwy między sąsiadami na liście: mx = największe poz[nast[i]] - poz[i] - 1. Teraz idź od j = q do j = 2: usuń j z listy (lampka znów świeci), a przerwy z obu stron sklejają się w jedną: mx = max(mx, poz[nast[j]] - poz[poprz[j]] - 1). Po usunięciu j masz stan po j − 1 przepaleniach — dodaj mx do sumy.`,
            tests: (r) => {
                const gen = (n, q) => `${n} ${q} ${wzglednie(r, n)} ${r.int(0, n - 1)}`;
                return ['1 1 0 0', '2 2 1 0', '5 1 2 4', '10 10 3 0', '7 7 1 6', '12 5 5 11', gen(30, 20), gen(1000, 700), gen(1000000000, 1000000), gen(1000000, 1000000), `1000000000 1000000 1 ${r.int(0, 999999999)}`, '1000000000 1000000 999999999 0', gen(999999937, 1000000), gen(2000000, 1000000)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 4) return 'dane'; const [n, q, k, c] = t; if (!calk(n, 1, 1e9) || !calk(q, 1, Math.min(n, 1e6)) || !calk(k, 0, n - 1) || !calk(c, 0, n - 1)) return 'zakresy'; return nwd(k, n) === 1 ? null : 'NWD(k, n) ≠ 1'; },
            solve: (inp) => String(lampki(...nums(inp))),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 1000005;
int nast[N], poprz[N];
long long poz[N];
int main() {
    long long n, k, c;
    int q;
    cin >> n >> q >> k >> c;
    vector<pair<long long, int>> t;
    for (int j = 1; j <= q; j++) {
        poz[j] = (j * k + c) % n + 1;
        t.push_back({poz[j], j});
    }
    sort(t.begin(), t.end());
    poz[0] = 0;
    poz[q + 1] = n + 1;
    int ost = 0;
    for (auto [p, j] : t) {
        nast[ost] = j;
        poprz[j] = ost;
        ost = j;
    }
    nast[ost] = q + 1;
    poprz[q + 1] = ost;
    long long mx = 0;
    for (int i = 0; i != q + 1; i = nast[i]) mx = max(mx, poz[nast[i]] - poz[i] - 1);
    long long suma = mx;
    for (int j = q; j >= 2; j--) {
        int a = poprz[j], b = nast[j];
        nast[a] = b;
        poprz[b] = a;
        mx = max(mx, poz[b] - poz[a] - 1);
        suma += mx;
    }
    cout << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-dwa-kursory', krok: 9, level: 'trudne',
            title: 'Edytor dla dwojga',
            short: 'Dwa kursory to dwa iteratory na jednej list<char>. Kursor „przykleja się” do litery tuż za nim, więc wstawianie nigdy go nie psuje — uważać trzeba tylko przy Backspace, gdy druga osoba stoi tuż przed usuwaną literą.',
            tags: ['dwa iteratory na jednej liście', 'insert przed iteratorem', 'erase i naprawianie iteratora'],
            statement: ['Ala (A) i Bartek (B) piszą razem jeden tekst, a każde ma własny kursor. Na początku tekst jest pusty, oba kursory stoją na jego końcu, a klawiaturę ma Ala. Dostajesz zapis wszystkich naciśniętych klawiszy:',
                'A albo B — klawiaturę przejmuje Ala albo Bartek (jeśli już ją ma, nic się nie zmienia); mała litera — osoba z klawiaturą wpisuje ją w miejscu swojego kursora, a kursor ląduje za nową literą; < albo > — jej kursor przesuwa się o jedno miejsce w lewo albo w prawo (na początku albo na końcu tekstu nic się nie dzieje); - (minus) — Backspace: znika litera tuż przed jej kursorem (jeśli jest).',
                'Kursor jest „przyklejony” do litery, która stoi tuż za nim (albo do końca tekstu). Dlatego gdy jedna osoba wpisuje literę dokładnie tam, gdzie stoi kursor drugiej, nowa litera pojawia się przed oboma kursorami. A gdy znika litera, do której przykleił się kursor drugiej osoby, ten kursor przykleja się do następnej litery.',
                'Wypisz końcowy tekst, w którym w miejscu kursora Ali stoi litera A, a w miejscu kursora Bartka — B. Gdy oba kursory stoją w tym samym miejscu, wypisz AB.'],
            input_format: ['Jeden wiersz: zapis klawiszy — napis z małych liter i znaków A, B, <, > oraz -.'],
            output_format: ['Jeden wiersz: końcowy tekst z literami A i B w miejscach kursorów.'],
            constraints: ['Zapis ma od 1 do 100 000 znaków.', 'Na końcu tekst ma najwyżej 20 000 liter.'],
            examples: [{ input: 'ab<<cBxy<-', note: 'Ala wpisuje ab — kursor Bartka jest przyklejony do końca tekstu, więc też stoi za b. Ala cofa się dwa razy (stoi przed a) i wpisuje c: tekst to cab, a kursor Ali stoi między c i a. Bartek przejmuje klawiaturę, dopisuje xy na końcu (cabxy), cofa się o jedno miejsce (przed y) i usuwa x. Wynik: cAabBy.' },
                { input: 'abc<B<<A-', note: 'Po abc i jednym < kursor Ali stoi przed c. Bartek cofa się dwa razy — stoi przed b, czyli jest przyklejony do b. Ala naciska Backspace i usuwa właśnie b, więc kursor Bartka przykleja się do następnej litery — c, tej samej co kursor Ali. Wynik: aABc.' }],
            hint: R`list<char> tekst; list<char>::iterator kur[2] = {tekst.end(), tekst.end()}; int kto = 0;. Litera: tekst.insert(kur[kto], z); — wstawia przed iteratorem, a oba kursory dalej wskazują swoje litery. <: if (kur[kto] != tekst.begin()) kur[kto]--;. Backspace: auto u = prev(kur[kto]); if (kur[1 - kto] == u) kur[1 - kto] = kur[kto]; tekst.erase(u); — najpierw napraw drugi kursor, bo po erase iterator u jest już nieważny. Na koniec przejdź po liście i przed każdą literą (oraz na samym końcu) sprawdź, czy stoi tam któryś kursor.`,
            tests: (r) => {
                // w: wagi [litera, <, >, -, zmiana osoby]; kursory jako liczby (ile liter przed kursorem), żeby pilnować długości tekstu
                const gen = (dl, w, maxLen = 20000, alf = 26) => {
                    let len = 0, kto = 0;
                    const pos = [0, 0], out = [];
                    for (let i = 0; i < dl; i++) {
                        let c = losWaga(r, w);
                        if (c === 0 && len >= maxLen) c = 3;
                        if (c === 0) { const p = pos[kto]; len++; pos[kto]++; if (pos[1 - kto] >= p) pos[1 - kto]++; out.push(String.fromCharCode(97 + r.int(0, alf - 1))); } else if (c === 1) { if (pos[kto] > 0) pos[kto]--; out.push('<'); } else if (c === 2) { if (pos[kto] < len) pos[kto]++; out.push('>'); } else if (c === 3) {
                            if (pos[kto] > 0) { const d = pos[kto] - 1; len--; pos[kto]--; if (pos[1 - kto] > d) pos[1 - kto]--; }
                            out.push('-');
                        } else { kto = r.int(0, 1); out.push(kto ? 'B' : 'A'); }
                    }
                    return out.join('');
                };
                return ['A', 'B<>-', 'abc', 'abcB<<<x', 'xyAB-', 'aB-A-', 'ab<B<<<>A--', gen(30, [3, 1, 1, 1, 2], 20000, 3), gen(300, [3, 2, 1, 1, 1]), gen(100000, [3, 1, 1, 1.4, 0.5]), gen(100000, [2, 2, 2, 1.5, 3], 20000, 2), gen(100000, [5, 3, 1, 4, 1], 5000), gen(100000, [1, 1, 1, 1, 1]), gen(100000, [4, 0.2, 0.2, 3, 0.1]),
                    `${'ab'.repeat(5000)}${'<'.repeat(4000)}B${'<'.repeat(6000)}${'-'.repeat(3000)}A${'-'.repeat(2000)}`];
            },
            check: (inp) => { const s = inp.trim(); if (!/^[a-zAB<>-]{1,100000}$/.test(s)) return 'zapis'; return dwaKursory(s).length - 2 <= 20000 ? null : 'za dlugi tekst'; },
            solve: (inp) => dwaKursory(inp.trim()),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string zapis;
    cin >> zapis;
    list<char> tekst;
    list<char>::iterator kur[2] = {tekst.end(), tekst.end()};
    int kto = 0;
    for (char z : zapis) {
        if (z == 'A') kto = 0;
        else if (z == 'B') kto = 1;
        else if (z == '<') {
            if (kur[kto] != tekst.begin()) kur[kto]--;
        } else if (z == '>') {
            if (kur[kto] != tekst.end()) kur[kto]++;
        } else if (z == '-') {
            if (kur[kto] != tekst.begin()) {
                auto u = prev(kur[kto]);
                if (kur[1 - kto] == u) kur[1 - kto] = kur[kto];
                tekst.erase(u);
            }
        } else {
            tekst.insert(kur[kto], z);
        }
    }
    string wynik;
    for (auto it = tekst.begin(); ; it++) {
        if (it == kur[0]) wynik += 'A';
        if (it == kur[1]) wynik += 'B';
        if (it == tekst.end()) break;
        wynik += *it;
    }
    cout << wynik << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-zuma', krok: 9, level: 'trudne',
            title: 'Kulki w rzędzie',
            short: 'Rząd kulek to lista na tablicach, a strażnicy dostają dwa różne „kolory”, których nie ma żadna kulka. Strzał to wstawienie za kulkę x, znikanie — wycięcie całej serii naraz. Potem patrzysz tylko na dwie kulki, które się spotkały: jeśli mają ten sam kolor, może ruszyć reakcja łańcuchowa.',
            tags: ['wstawianie za element', 'wycinanie całej serii w O(1)', 'reakcja łańcuchowa', 'strażnicy z „kolorem”'],
            statement: ['W rzędzie leży n kolorowych kulek, a kolory to małe litery. Kulki mają numery od 1 do n (od lewej). Gracz oddaje q strzałów: j-ty strzał „x c” wstawia nową kulkę koloru c tuż za kulkę numer x (x = 0 oznacza: na sam początek rzędu). Nowa kulka dostaje numer n + j.',
                'Jeśli nowa kulka należy teraz do serii co najmniej trzech kulek tego samego koloru, które leżą tuż obok siebie, cała ta seria znika, a rząd się zsuwa. Gdy po zniknięciu spotkają się dwie kulki tego samego koloru i razem z kulkami tego koloru obok tworzą serię co najmniej trzech — ona też znika. I tak dalej: to reakcja łańcuchowa.',
                'Serie, które leżały w rzędzie od początku, same nie znikają — znika tylko seria z nową kulką i serie z reakcji łańcuchowej. Po każdym strzale wypisz, ile kulek zniknęło, a na koniec wypisz cały rząd.'],
            input_format: ['W pierwszym wierszu napis z małych liter — kolory kulek od lewej.', 'W drugim wierszu liczba q.', 'W każdym z kolejnych q wierszy strzał: liczba x i mała litera c.'],
            output_format: ['q wierszy: ile kulek zniknęło po kolejnych strzałach (razem z nową kulką).', 'W ostatnim wierszu kolory kulek, które zostały, od lewej — albo PUSTO, jeśli nie została żadna.'],
            constraints: ['1 ≤ n ≤ 10 000', '1 ≤ q ≤ 3000', 'x = 0 albo kulka numer x leży w rzędzie w chwili strzału.'],
            examples: [{ input: 'abbaac\n3\n3 b\n0 c\n8 c', note: 'Pierwszy strzał wstawia b (kulka 7) za kulkę 3: a b b b a a c. Trzy b znikają, spotykają się dwie a — razem z trzecią a obok tworzą serię a a a, która też znika. Zniknęło 6 kulek i został sam c. Drugi strzał kładzie c (kulka 8) na początku: c c — tylko dwie, nic nie znika. Trzeci wstawia c za kulkę 8: seria c c c znika i rząd jest pusty.' },
                { input: 'aaabb\n1\n5 b', note: 'Znika seria b b b z nową kulką. Za nią nie ma już żadnej kulki, więc reakcja się kończy. Seria a a a leżała w rzędzie od początku, więc zostaje.' }],
            hint: R`Tablice nast, poprz i kol o rozmiarze n + q + 2. Strażnikom 0 i K = n + q + 1 daj dwa różne „kolory”, np. kol[0] = '<' i kol[K] = '>' — żadna seria ich nie obejmie i nie trzeba osobnych warunków. Po wstawieniu kulki nowa idź od niej w lewo i w prawo, dopóki kolor się zgadza: masz końce serii l i p oraz jej długość. Jeśli długość ≥ 3, wytnij całą serię naraz: a = poprz[l], b = nast[p], nast[a] = b, poprz[b] = a. Jeśli kol[a] == kol[b], powtórz sprawdzanie od kulki a.`,
            tests: (r) => {
                const rzad = (n, alf, maxSeria) => {
                    let s = '';
                    while (s.length < n) { const c = String.fromCharCode(97 + r.int(0, alf - 1)); if (s.length && s[s.length - 1] === c) continue; s += c.repeat(Math.min(r.int(1, maxSeria), n - s.length)); }
                    return s;
                };
                // pTraf — jak często strzał ma kolor sąsiada (wtedy zwykle coś znika)
                const gen = (n, q, alf, pTraf = 0.6, maxSeria = 2) => {
                    const s = rzad(n, alf, maxSeria), Z = new Zuma(s, q), zyje = new Worek(), out = [];
                    for (let i = 1; i <= n; i++) zyje.dodaj(i);
                    for (let j = 1; j <= q; j++) {
                        const x = zyje.ile === 0 || r() < 0.03 ? 0 : zyje.los(r);
                        let c = String.fromCharCode(97 + r.int(0, alf - 1));
                        if (r() < pTraf) { const sas = r() < 0.5 ? x : Z.L.nast[x]; if (sas !== 0 && sas !== Z.L.K) c = Z.kol[sas]; }
                        Z.strzal(x, c);
                        zyje.dodaj(n + j);
                        for (const y of Z.znikly) zyje.usun(y);
                        out.push(`${x} ${c}`);
                    }
                    return `${s}\n${q}\n${out.join('\n')}`;
                };
                return ['a\n1\n1 a', 'aa\n1\n0 a', 'aaa\n1\n0 b', 'aaa\n1\n3 a', 'aabbccddccbbaa\n1\n7 d', 'aab\n4\n2 a\n0 b\n5 b\n0 c', 'abab\n3\n1 b\n2 a\n0 a',
                    gen(10, 8, 2), gen(50, 40, 3), gen(300, 200, 3), gen(10000, 3000, 2, 0.5), gen(10000, 3000, 3, 0.7), gen(10000, 3000, 4, 0.8, 4), gen(5000, 3000, 2, 0.9), gen(100, 3000, 2, 0.7), gen(10000, 3000, 26, 0.3, 3)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), s = t[0].trim(), q = Number(t[1]);
                if (!/^[a-z]{1,10000}$/.test(s) || !calk(q, 1, 3000) || t.length !== q + 2) return 'dane';
                const Z = new Zuma(s, q);
                for (let j = 0; j < q; j++) {
                    const w = slowaW(t[j + 2]);
                    if (w.length !== 2 || !/^[a-z]$/.test(w[1])) return 'strzał';
                    const x = Number(w[0]);
                    if (!calk(x, 0, s.length + j) || (x !== 0 && !Z.L.jest[x])) return 'kulki x nie ma w rzędzie';
                    Z.strzal(x, w[1]);
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), s = t[0].trim(), q = Number(t[1]), Z = new Zuma(s, q), out = [];
                for (let j = 0; j < q; j++) { const [x, c] = slowaW(t[j + 2]); out.push(Z.strzal(Number(x), c)); }
                out.push(Z.rzad() || 'PUSTO');
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 13005;
int nast[N], poprz[N];
char kol[N];
int main() {
    string s;
    int q;
    cin >> s >> q;
    int n = s.size(), K = n + q + 1;
    kol[0] = '<';   // strażnicy mają „kolory”, których nie ma żadna kulka
    kol[K] = '>';
    int ost = 0;
    for (int i = 1; i <= n; i++) {
        kol[i] = s[i - 1];
        nast[ost] = i;
        poprz[i] = ost;
        ost = i;
    }
    nast[ost] = K;
    poprz[K] = ost;
    for (int j = 1; j <= q; j++) {
        int x;
        char c;
        cin >> x >> c;
        int nowa = n + j;
        kol[nowa] = c;
        int z = nast[x];
        nast[x] = nowa;
        poprz[nowa] = x;
        nast[nowa] = z;
        poprz[z] = nowa;
        int znikly = 0, srodek = nowa;
        while (true) {
            int l = srodek, p = srodek, dl = 1;
            while (kol[poprz[l]] == kol[srodek]) {
                l = poprz[l];
                dl++;
            }
            while (kol[nast[p]] == kol[srodek]) {
                p = nast[p];
                dl++;
            }
            if (dl < 3) break;
            int a = poprz[l], b = nast[p];
            nast[a] = b;   // cała seria od l do p znika naraz
            poprz[b] = a;
            znikly += dl;
            if (kol[a] != kol[b]) break;
            srodek = a;
        }
        cout << znikly << "\n";
    }
    if (nast[0] == K) cout << "PUSTO";
    for (int i = nast[0]; i != K; i = nast[i]) cout << kol[i];
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-wieksi-sasiedzi', krok: 9, level: 'trudne',
            title: 'Sygnały między wieżami',
            short: 'Usuwasz wieże z listy od najniższej, więc w chwili usuwania sąsiad na liście to najbliższa wyższa wieża. Przy równych wysokościach liczy się kolejność: w jednym przejściu równe usuwasz od lewej (dla sąsiada z lewej), w drugim — od prawej.',
            tags: ['usuwanie od najniższej', 'sąsiad na liście = najbliższy wyższy', 'równe wysokości', 'dwa przejścia'],
            statement: ['W rzędzie stoi n wież; i-ta ma wysokość hᵢ. Każda wieża wysyła sygnał do najbliższej wieży, która jest od niej ściśle wyższa — ta może stać z lewej albo z prawej strony. Sygnał pokonuje odległość |i − j|, gdzie j to numer tej wyższej wieży. Wieża, od której żadna inna nie jest wyższa, nie wysyła sygnału.',
                'Wysokości daje generator: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m, a hᵢ = xᵢ. Wypisz sumę odległości pokonanych przez wszystkie sygnały. Iloczyn xᵢ₋₁ · a licz w long long.',
                'Uwaga na czas: n może wynosić milion, więc szukanie wyższej wieży krok po kroku w obie strony będzie za wolne.'],
            input_format: ['Jeden wiersz: liczby n, s, a, b, m.'],
            output_format: ['Jedna liczba — suma odległości.'],
            constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '7 6 4 1 12', note: 'Wysokości to 6 1 5 9 1 5 9. Wieża 1 wysyła sygnał do wieży 4 (odległość 3), wieża 2 do wieży 1 (1), wieża 3 do wieży 4 (1), wieża 5 do wieży 4 (1), a wieża 6 do wieży 7 (1). Wieże 4 i 7 mają po 9 i żadna wieża nie jest od nich wyższa — równa wysokość się nie liczy. Suma: 3 + 1 + 1 + 1 + 1 = 7.' }],
            hint: R`Połącz wieże w listę 1..n (strażnicy 0 i n + 1). Przejście 1: posortuj pary {h[i], i} rosnąco i usuwaj wieże w tej kolejności. W chwili usuwania wieży i jej lewy sąsiad poprz[i] to najbliższa wyższa wieża z lewej: niższe już zniknęły, a równe z lewej też (przy równym h mniejszy numer idzie pierwszy). Zapisz lewy[i] = poprz[i]. Przejście 2: odbuduj listę i usuwaj wieże posortowane po {h[i], -i} — teraz nast[i] to najbliższa wyższa z prawej. Weź bliższą z dwóch, pomijając strażników.`,
            tests: (r) => {
                const los = (n, m) => `${n} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 5 0 0 10', '2 1 1 1 10', '3 0 0 0 1', '5 3 1 4 5', los(10, 10), los(1000, 1000000), los(1000000, 1000000000), los(1000000, 10), los(1000000, 2), '1000000 0 1 1 1000000000', '1000000 999999999 1 999999999 1000000000', los(500000, 1000), '1000000 0 1 1 1000'];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 5) return 'dane'; const [n, s, a, b, m] = t; return calk(n, 1, 1e6) && calk(m, 1, 1e9) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => String(sygnaly(...nums(inp))),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 1000005;
int nast[N], poprz[N], lewy[N];
long long h[N];
int main() {
    long long n, s, A, B, m;
    cin >> n >> s >> A >> B >> m;
    long long x = s;
    vector<pair<long long, int>> t;
    for (int i = 1; i <= n; i++) {
        if (i > 1) x = (x * A + B) % m;
        h[i] = x;
        t.push_back({h[i], i});
    }
    // przejście 1: od najniższej, a przy równych — od lewej
    for (int i = 0; i <= n; i++) nast[i] = i + 1;
    for (int i = 1; i <= n + 1; i++) poprz[i] = i - 1;
    sort(t.begin(), t.end());
    for (auto [w, i] : t) {
        lewy[i] = poprz[i];
        nast[poprz[i]] = nast[i];
        poprz[nast[i]] = poprz[i];
    }
    // przejście 2: od najniższej, a przy równych — od prawej
    for (int i = 0; i <= n; i++) nast[i] = i + 1;
    for (int i = 1; i <= n + 1; i++) poprz[i] = i - 1;
    for (auto& p : t) p.second = -p.second;
    sort(t.begin(), t.end());
    long long suma = 0;
    for (auto [w, minusI] : t) {
        int i = -minusI;
        long long d = -1;
        if (lewy[i] != 0) d = i - lewy[i];
        int P = nast[i];
        if (P != n + 1 && (d == -1 || P - i < d)) d = P - i;
        if (d > 0) suma += d;
        nast[poprz[i]] = nast[i];
        poprz[nast[i]] = poprz[i];
    }
    cout << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-mediana-z-usuwaniem', krok: 9, level: 'trudne',
            title: 'Mediana po każdym usunięciu',
            short: 'Liczby leżą na liście posortowanej rosnąco, a wskaźnik med pokazuje środkową. Po usunięciu jednej liczby środek przesuwa się najwyżej o jedno miejsce — w którą stronę, zależy od tego, czy liczb było parzyście, czy nieparzyście, i po której stronie środka stała usuwana.',
            tags: ['lista posortowana po wartościach', 'wskaźnik na środek', 'przesuwanie o jedno miejsce w O(1)'],
            statement: ['Masz n liczb w₁, w₂, …, wₙ. Medianą c liczb nazwijmy tę, która po ustawieniu ich rosnąco stoi na miejscu (c + 1) / 2 (dzielenie całkowite, jak w C++) — przy parzystym c to lewa z dwóch środkowych. Równe liczby ustawiamy według numerów: wᵢ stoi przed wⱼ, gdy wᵢ < wⱼ albo wᵢ = wⱼ i i < j.',
                'Liczby usuwamy po kolei: w j-tym kroku (j = 1, 2, …, n − 1) znika liczba numer (j · k mod n) + 1. Gwarantujemy, że NWD(k, n) = 1 — wtedy usuwane numery są różne, a na końcu zostaje samo w₁. Policz medianę na początku i po każdym usunięciu, a potem wypisz sumę tych n median.',
                'Liczby daje generator: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m, a wᵢ = xᵢ. Iloczyny licz w long long.'],
            input_format: ['Jeden wiersz: liczby n, k, s, a, b, m.'],
            output_format: ['Jedna liczba — suma n median.'],
            constraints: ['1 ≤ n ≤ 1 000 000', '0 ≤ k < n, NWD(k, n) = 1 (przy n = 1 jest k = 0)', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 2 4 3 1 10', note: 'Liczby to 4 3 0 1 4, a usuwane są kolejno numery 3, 5, 2 i 4. Mediany: z 0 1 3 4 4 — 3; po usunięciu w₃ = 0 (zostaje 1 3 4 4) — 3; po usunięciu w₅ = 4 (1 3 4) — 3; po usunięciu w₂ = 3 (1 4) — 1; na końcu zostaje samo w₁ = 4. Suma: 3 + 3 + 3 + 1 + 4 = 14.' }],
            hint: R`Posortuj pary {w[i], i} i połącz numery w listę; med to numer na miejscu (n + 1) / 2. Usuwasz y, a liczb jest c. Gdy c jest nieparzyste, mediana przesuwa się o jedno miejsce w lewo — chyba że y stoi przed med: if (y == med || przed(med, y)) med = poprz[med];. Gdy c jest parzyste — w prawo, chyba że y stoi za med: if (y == med || przed(y, med)) med = nast[med];. Dopiero potem wypnij y z listy. Funkcja przed(i, j) porównuje pary {w[i], i} i {w[j], j}.`,
            tests: (r) => {
                const gen = (n, m) => `${n} ${wzglednie(r, n)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 0 7 0 0 10', '2 1 5 1 1 10', '3 2 0 0 0 1', '6 5 3 2 1 7', gen(10, 10), gen(1000, 1000000), gen(1000000, 1000000000), gen(1000000, 3), `1000000 1 ${r.int(0, 999)} 1 1 1000`, '1000000 999999 0 1 1 1000000000', gen(999983, 1000000000), gen(500000, 2)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 6) return 'dane'; const [n, k, s, a, b, m] = t; if (!calk(n, 1, 1e6) || !calk(k, 0, n - 1) || !calk(m, 1, 1e9) || ![s, a, b].every((x) => calk(x, 0, m - 1))) return 'zakresy'; return nwd(k, n) === 1 ? null : 'NWD(k, n) ≠ 1'; },
            solve: (inp) => String(mediany(...nums(inp))),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 1000005;
int nast[N], poprz[N];
long long w[N];
// czy liczba numer i stoi na liście przed liczbą numer j
bool przed(int i, int j) {
    return w[i] < w[j] || (w[i] == w[j] && i < j);
}
int main() {
    long long n, k, s, A, B, m;
    cin >> n >> k >> s >> A >> B >> m;
    long long x = s;
    vector<pair<long long, int>> t;
    for (int i = 1; i <= n; i++) {
        if (i > 1) x = (x * A + B) % m;
        w[i] = x;
        t.push_back({w[i], i});
    }
    sort(t.begin(), t.end());
    int ost = 0;
    for (auto [v, i] : t) {
        nast[ost] = i;
        poprz[i] = ost;
        ost = i;
    }
    nast[ost] = n + 1;
    poprz[n + 1] = ost;
    int med = t[(n + 1) / 2 - 1].second;
    long long ile = n, suma = w[med];
    for (long long j = 1; j <= n - 1; j++) {
        int y = j * k % n + 1;
        if (ile % 2 == 1) {
            if (y == med || przed(med, y)) med = poprz[med];
        } else {
            if (y == med || przed(y, med)) med = nast[med];
        }
        nast[poprz[y]] = nast[y];
        poprz[nast[y]] = poprz[y];
        ile--;
        suma += w[med];
    }
    cout << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-lekcja-tanca', krok: 9, level: 'trudne',
            title: 'Lekcja tańca',
            short: 'Pary sąsiadów trzymaj na kopcu, a szereg — na liście. Gdy para wychodzi, nie szukasz na kopcu jej starych par z sąsiadami: przy zdejmowaniu sprawdzasz tylko, czy para wciąż stoi obok siebie (leniwe usuwanie), i dokładasz jedną nową parę — osoby, które właśnie się spotkały.',
            tags: ['kopiec + lista', 'leniwe usuwanie z kopca', 'nowi sąsiedzi po usunięciu', 'remis: najbardziej z lewej'],
            statement: ['Na lekcję tańca przyszło n osób; stoją w szeregu i mają numery od 1 do n. Każda osoba to chłopiec albo dziewczyna i ma jakiś poziom umiejętności. Dopóki w szeregu stoją tuż obok siebie chłopiec i dziewczyna, instruktor wybiera taką parę sąsiadów (w dowolnej kolejności), w której różnica umiejętności jest najmniejsza; przy remisie — parę, która stoi najbardziej z lewej. Para wychodzi na parkiet, a szereg się zsuwa.',
                'Dane osób daje generator: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m. Osoba i jest chłopcem, gdy xᵢ jest parzyste, a dziewczyną, gdy nieparzyste; jej umiejętności to xᵢ / 2 (dzielenie całkowite). Iloczyn licz w long long.',
                'Wypisz, ile par wyszło na parkiet i jaka jest suma różnic umiejętności w tych parach, a potem numery osób z ostatniej pary (najpierw tej, która stała z lewej) — albo BRAK, jeśli nie powstała żadna para.'],
            input_format: ['Jeden wiersz: liczby n, s, a, b, m.'],
            output_format: ['W pierwszym wierszu: liczba par i suma różnic.', 'W drugim wierszu: numery osób z ostatniej pary albo BRAK.'],
            constraints: ['1 ≤ n ≤ 300 000', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '7 0 11 19 20', note: 'Generator daje 0 19 8 7 16 15 4, czyli (C — chłopiec, D — dziewczyna, w nawiasie umiejętności): C(0) D(9) C(4) D(3) C(8) D(7) C(2). Najmniejszą różnicę 1 mają pary 3–4 i 5–6 — wychodzi 3–4, bo stoi bardziej z lewej. Teraz obok siebie stają osoby 2 i 5: D(9) i C(8), różnica 1 — i ta para wygrywa remis z parą 5–6. Zostają osoby 1, 6 i 7: para 1–6 ma różnicę 7, a 6–7 — 5, więc wychodzi 6–7, a osoba 1 zostaje sama. Razem 3 pary, suma 1 + 1 + 5 = 7, ostatnia para: 6 7.' }],
            hint: R`priority_queue<tuple<long long, int, int>, vector<tuple<long long, int, int>>, greater<tuple<long long, int, int>>> pq; — krotka {różnica, lewy, prawy}, najmniejsza na górze; przy równej różnicy wygrywa mniejszy numer lewej osoby, czyli para bardziej z lewej. Na start wrzuć wszystkie pary sąsiadów chłopiec–dziewczyna. Zdejmujesz {d, i, j}: jeśli i albo j już wyszło (albo nast[i] != j), pomiń tę krotkę. Inaczej para wychodzi: l = poprz[i], p = nast[j], wypnij i oraz j, a jeśli l i p to nie strażnicy i mają różne płcie — wrzuć {|u[l] - u[p]|, l, p}.`,
            tests: (r) => {
                const los = (n, m) => `${n} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 0 0 0 1', '2 0 1 1 10', '4 0 2 0 8', '6 1 1 1 1000', los(10, 20), los(1000, 1000000), los(300000, 1000000000), los(300000, 20), '300000 0 1 1 1000000000', `300000 ${2 * r.int(0, 99999)} 2 0 200000`, los(300000, 3), los(299999, 1000)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 5) return 'dane'; const [n, s, a, b, m] = t; return calk(n, 1, 300000) && calk(m, 1, 1e9) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => taniec(...nums(inp)),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 300005;
int nast[N], poprz[N], plec[N];
long long u[N];
bool jest[N];
int main() {
    long long n, s, A, B, m;
    cin >> n >> s >> A >> B >> m;
    long long x = s;
    for (int i = 1; i <= n; i++) {
        if (i > 1) x = (x * A + B) % m;
        plec[i] = x % 2;
        u[i] = x / 2;
        nast[i] = i + 1;
        poprz[i] = i - 1;
        jest[i] = true;
    }
    nast[0] = 1;
    poprz[n + 1] = n;
    // {różnica, lewy, prawy} — najmniejsza krotka na górze kopca
    priority_queue<tuple<long long, int, int>, vector<tuple<long long, int, int>>, greater<tuple<long long, int, int>>> pq;
    for (int i = 1; i < n; i++)
        if (plec[i] != plec[i + 1]) pq.push({llabs(u[i] - u[i + 1]), i, i + 1});
    long long pary = 0, suma = 0;
    int ostL = 0, ostP = 0;
    while (!pq.empty()) {
        auto [d, i, j] = pq.top();
        pq.pop();
        if (!jest[i] || !jest[j] || nast[i] != j) continue;   // ta para już nie stoi obok siebie
        pary++;
        suma += d;
        ostL = i;
        ostP = j;
        int l = poprz[i], p = nast[j];
        nast[l] = p;
        poprz[p] = l;
        jest[i] = jest[j] = false;
        if (l != 0 && p != n + 1 && plec[l] != plec[p]) pq.push({llabs(u[l] - u[p]), l, p});
    }
    cout << pary << " " << suma << "\n";
    if (pary == 0) cout << "BRAK\n";
    else cout << ostL << " " << ostP << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-pamiec-lfu', krok: 9, level: 'trudne',
            title: 'Pamięć podręczna LFU',
            short: 'Dla każdej liczby użyć osobny kubełek-lista, a w kubełku strony od najdawniej używanej. Trafienie przenosi stronę splice’em do kubełka o jeden wyżej, a pudło wyrzuca pierwszą stronę z najniższego niepustego kubełka — jego numer trzymasz w zmiennej minF.',
            tags: ['kubełki: vector<list<int>>', 'splice między listami', 'iteratory w tablicy gdzie', 'najniższy niepusty kubełek'],
            statement: ['Tak jak w zadaniu o pamięci LRU, przeglądarka trzyma w szybkiej pamięci najwyżej k stron, a użytkownik otwiera po kolei q stron. Tym razem pamięć działa według strategii LFU (ang. least frequently used): każda strona w pamięci ma licznik użyć. Strona, która właśnie trafiła do pamięci, ma licznik 1, a każde trafienie zwiększa go o 1.',
                'Gdy strony nie ma w pamięci (pudło), a pamięć jest pełna, wypada strona z najmniejszym licznikiem; jeśli takich stron jest kilka — ta z nich, której najdawniej nikt nie używał. Strona, która wypadła, traci licznik: gdy wróci, znów zaczyna od 1.',
                'Numery stron daje ten sam generator co w zadaniu o LRU: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m, a i-ta otwierana strona ma numer (xᵢ mod d) + 1. Policz pudła i sumę numerów stron, które wypadły z pamięci. Uwaga na czas: szukanie strony do wyrzucenia przez przeglądanie całej pamięci będzie za wolne.'],
            input_format: ['W pierwszym wierszu liczby k, d i q.', 'W drugim wierszu liczby s, a, b i m.'],
            output_format: ['Dwie liczby: liczba pudeł i suma numerów stron, które wypadły z pamięci.'],
            constraints: ['1 ≤ k ≤ 200 000', '1 ≤ d ≤ 1 000 000', '1 ≤ q ≤ 500 000', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '3 4 10\n0 2 10 11', note: 'Strony to 1 3 1 1 4 3 4 2 2 3. Po pierwszych siedmiu otwarciach w pamięci są: 1 (licznik 3), 3 (licznik 2) i 4 (licznik 2). Strona 2 to pudło: najmniejszy licznik mają 3 i 4, a dawniej używana była 3 — więc wypada 3. Po trafieniu w 2 (teraz licznik 2) przychodzi 3 — znów pudło: remis między 4 i 2, wypada 4, bo była używana dawniej. Razem 5 pudeł, a wypadły strony 3 + 4 = 7.' }],
            hint: R`vector<list<int>> kub(q + 2); — kub[f] to strony z licznikiem f, od najdawniej używanej. vector<list<int>::iterator> gdzie(d + 1); vector<int> czest(d + 1, 0); int minF = 0;. Trafienie w stronę p z licznikiem f: kub[f + 1].splice(kub[f + 1].end(), kub[f], gdzie[p]); — iterator gdzie[p] zostaje ważny. Jeśli minF == f i kub[f] opustoszał, to minF = f + 1. Pudło przy pełnej pamięci: wyrzuć kub[minF].front(). Nowa strona idzie na koniec kub[1], a minF = 1.`,
            tests: (r) => {
                const gen = (k, d, q, m) => `${k} ${d} ${q}\n${r.int(0, m - 1)} ${r.int(1, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 1 1\n0 0 0 1', '1 2 5\n0 1 1 2', '2 3 9\n0 1 1 3', '5 3 20\n1 2 3 7', '2 3 12\n0 1 1 4', gen(3, 6, 30, 97), gen(10, 30, 500, 1009), gen(200000, 250000, 500000, 999999937), gen(200000, 1000000, 500000, 1000000000), gen(1000, 3000, 500000, 1000000000), gen(100, 600, 500000, 1000), gen(1, 1000000, 500000, 1000000000), gen(50000, 60000, 500000, 100003), gen(7, 10, 500000, 1000)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 7) return 'dane'; const [k, d, q, s, a, b, m] = t; return calk(k, 1, 200000) && calk(d, 1, 1e6) && calk(q, 1, 500000) && calk(m, 1, 1e9) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => lfu(...nums(inp)),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    long long k, d, q, s, A, B, m;
    cin >> k >> d >> q >> s >> A >> B >> m;
    vector<list<int>> kub(q + 2);              // kub[f] — strony z licznikiem f, od najdawniej używanej
    vector<list<int>::iterator> gdzie(d + 1);  // gdzie stoi strona w swoim kubełku
    vector<int> czest(d + 1, 0);               // licznik użyć; 0 — strony nie ma w pamięci
    long long x = s, pudla = 0, suma = 0;
    int ile = 0, minF = 0;
    for (int i = 0; i < q; i++) {
        if (i > 0) x = (x * A + B) % m;
        int p = x % d + 1;
        if (czest[p] > 0) {
            int f = czest[p];
            kub[f + 1].splice(kub[f + 1].end(), kub[f], gdzie[p]);
            czest[p] = f + 1;
            if (minF == f && kub[f].empty()) minF = f + 1;
            continue;
        }
        pudla++;
        if (ile == k) {
            int v = kub[minF].front();
            kub[minF].pop_front();
            czest[v] = 0;
            suma += v;
            ile--;
        }
        kub[1].push_back(p);
        gdzie[p] = prev(kub[1].end());
        czest[p] = 1;
        minF = 1;
        ile++;
    }
    cout << pudla << " " << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'li-b-final-notatnik', krok: 9, level: 'trudne',
            title: 'Wielki finał: notatnik',
            short: 'Lista wierszy, a w każdym wierszu lista znaków: list<list<char>>. Kursor to dwa iteratory — na wiersz i na znak tuż za kursorem. ENTER przenosi splice’em koniec wiersza do nowego wiersza, a Backspace na początku wiersza dokleja cały wiersz do poprzedniego.',
            tags: ['lista list: list<list<char>>', 'dwa iteratory kursora', 'splice fragmentu i całej listy', 'wszystko z lekcji naraz'],
            statement: ['Piszesz prosty notatnik. Na początku tekst ma jeden pusty wiersz, a kursor stoi na jego początku. Kursor zawsze stoi w jakimś wierszu: przed którymś znakiem albo na końcu wiersza. Polecenia:',
                'PISZ s — wpisz słowo s w miejscu kursora (kursor ląduje za nim); ENTER — podziel wiersz w miejscu kursora: to, co stoi za kursorem, przechodzi do nowego wiersza tuż pod spodem, a kursor — na początek nowego wiersza; BACKSPACE — usuń znak przed kursorem, a jeśli kursor stoi na początku wiersza (nie pierwszego), doklej ten wiersz na koniec poprzedniego — kursor stoi wtedy w miejscu sklejenia.',
                'LEWO, PRAWO — przesuń kursor o jeden znak; na początku wiersza LEWO przenosi go na koniec poprzedniego wiersza, a na końcu wiersza PRAWO — na początek następnego. GORA, DOL — przejdź do wiersza wyżej albo niżej, w tę samą kolumnę, a jeśli ten wiersz jest za krótki — na jego koniec. HOME, END — przejdź na początek albo na koniec wiersza. Polecenie, którego nie da się wykonać (np. GORA w pierwszym wierszu), nic nie robi.',
                'Na koniec wypisz liczbę wierszy, numer wiersza z kursorem (od 1) i kolumnę kursora, czyli liczbę znaków przed nim w jego wierszu, a potem cały tekst.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['W pierwszym wierszu trzy liczby: liczba wierszy tekstu, numer wiersza z kursorem i kolumna kursora.', 'Potem kolejne wiersze tekstu (pusty wiersz tekstu to pusty wiersz wyjścia).'],
            constraints: ['1 ≤ q ≤ 10 000', 'W PISZ s słowo s ma od 1 do 10 małych liter.', 'W każdej chwili każdy wiersz ma najwyżej 200 znaków.', 'Na końcu tekst ma najwyżej 20 000 liter i najwyżej 5000 wierszy.'],
            examples: [{ input: '14\nPISZ ala\nENTER\nPISZ kot\nHOME\nLEWO\nBACKSPACE\nPRAWO\nENTER\nGORA\nPISZ ma\nDOL\nHOME\nBACKSPACE\nEND', note: 'Po ala, ENTER i kot są dwa wiersze: ala i kot. HOME i LEWO przenoszą kursor na koniec pierwszego wiersza, a BACKSPACE usuwa ostatnie a: al. PRAWO (z końca wiersza) przenosi kursor na początek drugiego wiersza, ENTER zostawia w nim pusty wiersz, a kot przechodzi do trzeciego. GORA wraca do pustego wiersza, gdzie wpisujemy ma. DOL i HOME stawiają kursor na początku kot, a BACKSPACE dokleja kot do ma: makot, kursor w kolumnie 2. END przenosi go na koniec — do kolumny 5.' },
                { input: '7\nPISZ abcdef\nENTER\nPISZ xy\nGORA\nEND\nDOL\nPISZ z', note: 'GORA przenosi kursor z kolumny 2 drugiego wiersza do kolumny 2 pierwszego, a END — do kolumny 6. Drugi wiersz ma tylko 2 znaki, więc DOL stawia kursor na jego końcu (kolumna 2) i z trafia na koniec: xyz.' }],
            hint: R`list<list<char>> tekst(1); auto w = tekst.begin(); auto kur = w->begin(); int r = 1, k = 0; — w to wiersz z kursorem, kur to znak tuż za kursorem (albo w->end()), a r i k to numer wiersza i kolumna. ENTER: auto nowy = tekst.insert(next(w), list<char>()); nowy->splice(nowy->begin(), *w, kur, w->end()); w = nowy; kur = w->begin();. BACKSPACE na początku wiersza: auto wyzej = prev(w); kur = w->empty() ? wyzej->end() : w->begin(); k = wyzej->size(); wyzej->splice(wyzej->end(), *w); tekst.erase(w); w = wyzej;. GORA i DOL: k = min(k, (int)w->size()); kur = next(w->begin(), k);.`,
            tests: (r) => {
                // w: wagi poleceń w kolejności KOMENDY; generator pilnuje 200 znaków w wierszu, 20 000 liter i 5000 wierszy
                const gen = (q, w, alf = 26) => {
                    const stan = { w: [''], r: 0, k: 0 }, out = [];
                    let litery = 0;
                    for (let i = 0; i < q; i++) {
                        let c = KOMENDY[losWaga(r, w)], s = '';
                        const wr = stan.w[stan.r];
                        if (c === 'PISZ') { s = literyLos(r, r.int(1, 10), alf); if (wr.length + s.length > 200 || litery + s.length > 19000) c = 'ENTER'; }
                        if (c === 'ENTER' && stan.w.length >= 4900) c = 'BACKSPACE';
                        if (c === 'BACKSPACE' && stan.k === 0 && stan.r > 0 && stan.w[stan.r - 1].length + wr.length > 200) c = 'HOME';
                        if (c === 'BACKSPACE' && stan.k > 0) litery--;
                        if (c === 'PISZ') litery += s.length;
                        notatnik([[c, s]], stan);
                        out.push(c === 'PISZ' ? `PISZ ${s}` : c);
                    }
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nENTER', '3\nBACKSPACE\nLEWO\nGORA', '5\nPISZ abc\nLEWO\nLEWO\nENTER\nBACKSPACE', '6\nENTER\nENTER\nPISZ x\nGORA\nGORA\nBACKSPACE', '4\nPISZ ab\nENTER\nLEWO\nPRAWO',
                    gen(20, [4, 2, 1, 1, 1, 1, 1, 1, 1], 3), gen(200, [4, 1, 1, 2, 2, 1, 1, 0.5, 0.5]), gen(2000, [3, 1, 1, 2, 2, 2, 2, 1, 1]), gen(10000, [4, 1, 1, 2, 2, 1, 1, 0.5, 0.5]), gen(10000, [2, 1, 1, 3, 3, 3, 3, 1, 1]),
                    gen(10000, [3, 2, 4, 1, 1, 1, 1, 1, 1]), gen(10000, [2, 3, 1, 1, 1, 2, 2, 1, 1]), gen(10000, [3, 1, 0.5, 0.5, 0.5, 4, 4, 1, 2], 2)];
            },
            check: (inp) => {
                const pol = czytajNotatnik(inp);
                if (!pol) return 'dane';
                const stan = { w: [''], r: 0, k: 0 };
                for (const p of pol) { notatnik([p], stan); if (stan.w[stan.r].length > 200) return 'wiersz dłuższy niż 200 znaków'; }
                const litery = stan.w.reduce((a, x) => a + x.length, 0);
                return litery <= 20000 && stan.w.length <= 5000 ? null : 'za dużo tekstu';
            },
            solve: (inp) => { const st = notatnik(czytajNotatnik(inp)); return `${st.w.length} ${st.r + 1} ${st.k}\n${st.w.join('\n')}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<list<char>> tekst(1);   // na początku jeden pusty wiersz
    auto w = tekst.begin();      // wiersz z kursorem
    auto kur = w->begin();       // znak tuż za kursorem (albo w->end())
    int r = 1, k = 0;            // numer wiersza i kolumna kursora
    for (int i = 0; i < q; i++) {
        string c;
        cin >> c;
        if (c == "PISZ") {
            string s;
            cin >> s;
            for (char z : s) w->insert(kur, z);
            k += s.size();
        } else if (c == "ENTER") {
            auto nowy = tekst.insert(next(w), list<char>());
            nowy->splice(nowy->begin(), *w, kur, w->end());
            w = nowy;
            kur = w->begin();
            r++;
            k = 0;
        } else if (c == "BACKSPACE") {
            if (k > 0) {
                w->erase(prev(kur));
                k--;
            } else if (r > 1) {
                auto wyzej = prev(w);
                kur = w->empty() ? wyzej->end() : w->begin();
                k = wyzej->size();
                wyzej->splice(wyzej->end(), *w);
                tekst.erase(w);
                w = wyzej;
                r--;
            }
        } else if (c == "LEWO") {
            if (k > 0) {
                kur--;
                k--;
            } else if (r > 1) {
                w--;
                r--;
                kur = w->end();
                k = w->size();
            }
        } else if (c == "PRAWO") {
            if (kur != w->end()) {
                kur++;
                k++;
            } else if (next(w) != tekst.end()) {
                w++;
                r++;
                kur = w->begin();
                k = 0;
            }
        } else if (c == "GORA") {
            if (r > 1) {
                w--;
                r--;
                k = min(k, (int)w->size());
                kur = next(w->begin(), k);
            }
        } else if (c == "DOL") {
            if (next(w) != tekst.end()) {
                w++;
                r++;
                k = min(k, (int)w->size());
                kur = next(w->begin(), k);
            }
        } else if (c == "HOME") {
            kur = w->begin();
            k = 0;
        } else {   // END
            kur = w->end();
            k = w->size();
        }
    }
    cout << tekst.size() << " " << r << " " << k << "\n";
    for (auto& wiersz : tekst) {
        for (char z : wiersz) cout << z;
        cout << "\n";
    }
    return 0;
}`,
        },
    ];
};
