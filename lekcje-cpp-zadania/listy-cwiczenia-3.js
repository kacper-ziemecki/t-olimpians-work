// Listy — ćwiczenia w trakcie lekcji, części 7–8: sąsiedzi po usunięciu (licznik par i przerw poprawiany w O(1),
// suma podejść, multiset przerw, rundy „najpierw zbierz, potem usuń”, usuwanie w kolejności wartości, kandydaci
// na następną rundę, kopiec z leniwym usuwaniem) oraz wiele list naraz (tablica list, listy sąsiedztwa na tablicach
// glowa/nast, splice całej kolejki, BFS na tablicach, głowa i ogon każdej listy, strażnik każdej listy, wytnij i wklej,
// łączenie mniejszej drużyny do większej).
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { toks } = h;
    const P = require('./listy-pomoc');
    const { calk, Lista, lub, rozne, mulmod, PQ, wiecejKrotka, IMIONA } = P;
    const R = String.raw;
    const nums = (inp) => toks(inp).map(Number);
    const linie = (inp) => inp.split('\n');
    const slowaW = (w) => w.trim().split(/\s+/);
    const losWaga = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
    const specjalne = (r, q, ile) => { const t = new Array(q).fill(false); for (const i of r.shuffle(Array.from({ length: q }, (_, i) => i)).slice(0, ile)) t[i] = true; return t; };
    const pelna = (n) => new Lista(n, Array.from({ length: n }, (_, i) => i + 1));
    // n różnych rosnących pozycji z przedziału [0, max]
    function rosnace(r, n, max) {
        const s = new Set();
        while (s.size < n) s.add(r.int(0, max));
        return [...s].sort((a, b) => a - b);
    }
    // n różnych liczb z [1, max] w losowej kolejności
    function rozneWartosci(r, n, max) {
        const s = new Set();
        while (s.size < n) s.add(r.int(1, max));
        return r.shuffle([...s]);
    }
    // ciąg z generatora x₁ = s, xᵢ = (xᵢ₋₁·a + b) mod m
    function ciag(n, s, a, b, m) {
        const x = new Float64Array(n);
        let v = s;
        for (let i = 0; i < n; i++) { if (i > 0) v = (mulmod(v, a, m) + b) % m; x[i] = v; }
        return x;
    }
    // sprawdzenie „n liczb, potem q różnych numerów z 1..n” (wspólne dla zadań z usuwaniem)
    function dobreUsuwanie(t, n, q) { const u = t.slice(-q); return u.length === q && u.every((x) => calk(x, 1, n)) && new Set(u).size === q; }

    // rundy: co rundę odpada każdy, kto ma mniej niż sąsiad z lewej (stan z początku rundy); zwraca [rundy, lista]
    function rundyNaiwnie(h) {
        let a = Array.from(h), r = 0;
        for (;;) {
            const b = a.filter((v, i) => !(i > 0 && v < a[i - 1]));
            if (b.length === a.length) return [r, a];
            r++;
            a = b;
        }
    }
    // to samo z kandydatami (O(n)); zwraca [rundy, ile zostało]
    function rundySzybko(h) {
        const n = h.length, L = pelna(n), odszedl = new Uint8Array(n + 2);
        let kand = Array.from({ length: n - 1 }, (_, i) => i + 2), rundy = 0;
        for (;;) {
            const odch = [];
            for (const c of kand) if (!odszedl[c] && L.poprz[c] !== 0 && h[c - 1] < h[L.poprz[c] - 1]) { odszedl[c] = 1; odch.push(c); }
            if (!odch.length) return [rundy, L.ile];
            rundy++;
            for (const x of odch) L.usun(x);
            kand = [];
            for (const x of odch) { const c = L.nast[x]; if (c !== L.K && !odszedl[c]) kand.push(c); }
        }
    }
    // sklejanie kamieni: zawsze najlżejsza para sąsiadów (remis — bardziej na lewo); zwraca łączny koszt
    function sklejanie(w0) {
        const n = w0.length, w = [0, ...w0], L = pelna(n), pq = new PQ(wiecejKrotka);
        for (let i = 1; i < n; i++) pq.push([w[i] + w[i + 1], i, i + 1]);
        let koszt = 0;
        while (!pq.empty()) {
            const [s, i, j] = pq.top(); pq.pop();
            if (!L.jest[i] || !L.jest[j] || L.nast[i] !== j || s !== w[i] + w[j]) continue;
            koszt += s;
            w[i] = s;
            L.usun(j);
            const a = L.poprz[i], b = L.nast[i];
            if (a !== 0) pq.push([w[a] + w[i], a, i]);
            if (b !== L.K) pq.push([w[i] + w[b], i, b]);
        }
        if (!Number.isSafeInteger(koszt)) throw new Error('sklejanie: koszt poza zakresem dokładnych liczb JS');
        return koszt;
    }

    return [
        // ================================================================ KROK 7 · sąsiedzi po usunięciu
        {
            id: 'li-ss-rowne-pary', krok: 7, level: 'latwe',
            title: 'Koraliki tego samego koloru',
            short: 'Po zdjęciu koralika x zmieniają się tylko pary przy nim: znikają (lewy, x) i (x, prawy), a pojawia się (lewy, prawy). Licznik poprawiasz w O(1), bez liczenia wszystkiego od nowa.',
            tags: ['licznik poprawiany na bieżąco', 'para (lewy, prawy)', 'strażnik nie ma koloru'],
            statement: ['Na nitce jest n koralików ponumerowanych od 1 do n, po kolei; koralik i ma kolor zapisany jako i-ta litera napisu s. Para sąsiednich koralików jest ładna, jeśli oba mają ten sam kolor.',
                'Zdejmujesz z nitki q koralików, po jednym; pozostałe zsuwają się do siebie. Po każdym zdjęciu wypisz, ile jest teraz ładnych par sąsiednich koralików.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu napis s z n małych liter — kolory koralików.', 'W trzecim wierszu q różnych numerów koralików w kolejności zdejmowania.'],
            output_format: ['q wierszy: liczba ładnych par po kolejnych zdjęciach.'],
            constraints: ['2 ≤ n ≤ 20 000', '1 ≤ q ≤ min(n, 4000)'],
            examples: [{ input: '7 3\naabbaba\n3 5 6', note: 'Na starcie ładne są pary 1–2 (aa) i 3–4 (bb). Po zdjęciu 3 znika para 3–4, a nowa para 2–4 to a i b — zostaje 1. Po zdjęciu 5 obok siebie stają 4 i 6 (b i b) — 2. Po zdjęciu 6 znika para 4–6, a nowa 4–7 to b i a — 1.' }],
            hint: R`Dopisz spację na początek napisu (s = " " + s;), żeby kolor koralika i był w s[i]. Najpierw policz ładne pary raz, pętlą. Potem przy zdjęciu x: int L = poprz[x], P = nast[x]; if (L >= 1 && s[L] == s[x]) ile--; if (P <= n && s[x] == s[P]) ile--; if (L >= 1 && P <= n && s[L] == s[P]) ile++; i dopiero teraz usuń x z listy. Strażnicy 0 i n + 1 nie mają koloru — stąd warunki L >= 1 i P <= n.`,
            tests: (r) => {
                const gen = (n, q, alf) => `${n} ${q}\n${Array.from({ length: n }, () => String.fromCharCode(97 + r.int(0, alf - 1))).join('')}\n${rozne(r, n, q).join(' ')}`;
                return ['2 1\naa\n1', '2 2\nab\n2 1', '3 1\naba\n2', '5 5\naaaaa\n3 1 5 2 4', gen(8, 4, 2), gen(50, 30, 2), gen(20000, 4000, 2), gen(20000, 4000, 3), gen(20000, 4000, 26), gen(4000, 4000, 1), gen(20000, 1000, 2)];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length !== 3) return 'dane';
                const [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 2, 20000) || !calk(q, 1, Math.min(n, 4000))) return 'n q';
                if (!new RegExp(`^[a-z]{${n}}$`).test(t[1].trim())) return 'napis';
                return dobreUsuwanie(slowaW(t[2]).map(Number), n, q) && slowaW(t[2]).length === q ? null : 'numery';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n] = slowaW(t[0]).map(Number), s = ' ' + t[1].trim(), L = pelna(n), out = [];
                const lad = (a, b) => (a >= 1 && b <= n && s[a] === s[b] ? 1 : 0);
                let ile = 0;
                for (let i = 1; i < n; i++) ile += lad(i, i + 1);
                for (const x of slowaW(t[2]).map(Number)) { const a = L.poprz[x], b = L.nast[x]; ile += lad(a, b) - lad(a, x) - lad(x, b); L.usun(x); out.push(ile); }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[20005], poprz[20005];
int main() {
    int n, q;
    string s;
    cin >> n >> q >> s;
    s = " " + s;
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    int ile = 0;
    for (int i = 1; i < n; i++)
        if (s[i] == s[i + 1]) ile++;
    for (int k = 0; k < q; k++) {
        int x;
        cin >> x;
        int L = poprz[x], P = nast[x];
        if (L >= 1 && s[L] == s[x]) ile--;
        if (P <= n && s[x] == s[P]) ile--;
        if (L >= 1 && P <= n && s[L] == s[P]) ile++;
        nast[L] = P;
        poprz[P] = L;
        cout << ile << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-ss-dlugie-przerwy', krok: 7, level: 'latwe',
            title: 'Wycinka drzew',
            short: 'Po wycięciu drzewa x znikają przerwy (lewy, x) i (x, prawy), a pojawia się jedna dłuższa: (lewy, prawy). Licznik długich przerw poprawiasz w O(1).',
            tags: ['przerwa = p[P] − p[L]', 'licznik poprawiany na bieżąco', 'przerwa tylko między drzewami'],
            statement: ['Wzdłuż drogi rośnie n drzew ponumerowanych od 1 do n; drzewo i rośnie w punkcie pᵢ, a p₁ < p₂ < … < pₙ. Przerwa to odległość między dwoma sąsiednimi drzewami, które jeszcze stoją. Przerwa jest długa, jeśli jest większa niż D.',
                'Drwale wycinają q drzew, po jednym. Po każdym wycięciu wypisz, ile jest teraz długich przerw.'],
            input_format: ['W pierwszym wierszu liczby n, q i D.', 'W drugim wierszu n liczb p₁, …, pₙ.', 'W trzecim wierszu q różnych numerów drzew w kolejności wycinania.'],
            output_format: ['q wierszy: liczba długich przerw po kolejnych wycięciach.'],
            constraints: ['2 ≤ n ≤ 8000', '1 ≤ q ≤ min(n, 4000)', '1 ≤ D ≤ 10⁹', '0 ≤ p₁ < p₂ < … < pₙ ≤ 10⁶'],
            examples: [{ input: '6 3 3\n1 2 4 8 9 13\n4 2 5', note: 'Na starcie przerwy to 1, 2, 4, 1 i 4 — dwie są dłuższe niż 3. Po wycięciu drzewa 4 przerwy 4 i 1 zamieniają się w jedną: 9 − 4 = 5 (dalej 2 długie). Po wycięciu drzewa 2 przerwy 1 i 2 łączą się w 4 − 1 = 3, a 3 nie jest większe niż 3 — długie są dalej dwie. Po wycięciu 5 przerwy 5 i 4 łączą się w 9 — zostaje 1.' }],
            hint: R`Pomocnicza funkcja: int dluga(int a, int b) { return a >= 1 && b <= n && p[b] - p[a] > D; } — przy strażniku 0 albo n + 1 przerwy nie ma. Przy wycięciu x: ile -= dluga(L, x) + dluga(x, P); ile += dluga(L, P); i usuń x z listy. Tablice nast, poprz i p zrób globalne, a n i D też — żeby funkcja je widziała.`,
            tests: (r) => {
                const gen = (n, q, D, max) => `${n} ${q} ${D}\n${rosnace(r, n, max).join(' ')}\n${rozne(r, n, q).join(' ')}`;
                return ['2 1 1\n0 5\n1', '2 2 10\n0 5\n2 1', '3 1 2\n1 2 3\n2', '4 2 1000000000\n0 1 2 1000000\n2 3', gen(8, 4, 3, 30), gen(100, 60, 20, 1000), gen(8000, 4000, 150, 1000000), gen(8000, 4000, 1000, 1000000),
                    gen(8000, 4000, 1, 9000), gen(8000, 3000, 300, 1000000), gen(2000, 2000, 500, 1000000)];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length !== 3) return 'dane';
                const [n, q, D] = slowaW(t[0]).map(Number), p = slowaW(t[1]).map(Number), u = slowaW(t[2]).map(Number);
                if (!calk(n, 2, 8000) || !calk(q, 1, Math.min(n, 4000)) || !calk(D, 1, 1e9) || p.length !== n || u.length !== q) return 'dane';
                if (!p.every((x, i) => calk(x, 0, 1e6) && (i === 0 || x > p[i - 1]))) return 'pozycje';
                return dobreUsuwanie(u, n, q) ? null : 'numery';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, , D] = slowaW(t[0]).map(Number), p = [0, ...slowaW(t[1]).map(Number)], L = pelna(n), out = [];
                const dl = (a, b) => (a >= 1 && b <= n && p[b] - p[a] > D ? 1 : 0);
                let ile = 0;
                for (let i = 1; i < n; i++) ile += dl(i, i + 1);
                for (const x of slowaW(t[2]).map(Number)) { const a = L.poprz[x], b = L.nast[x]; ile += dl(a, b) - dl(a, x) - dl(x, b); L.usun(x); out.push(ile); }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int n, D;
int nast[8005], poprz[8005], p[8005];
int dluga(int a, int b) {
    return a >= 1 && b <= n && p[b] - p[a] > D;
}
int main() {
    int q;
    cin >> n >> q >> D;
    for (int i = 1; i <= n; i++) cin >> p[i];
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    int ile = 0;
    for (int i = 1; i < n; i++) ile += dluga(i, i + 1);
    for (int k = 0; k < q; k++) {
        int x;
        cin >> x;
        int L = poprz[x], P = nast[x];
        ile -= dluga(L, x) + dluga(x, P);
        ile += dluga(L, P);
        nast[L] = P;
        poprz[P] = L;
        cout << ile << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-ss-suma-podejsc', krok: 7, level: 'srednie',
            title: 'Suma podejść',
            short: 'Podejście z punktu a do b to max(0, h[b] − h[a]) — kolejność ma znaczenie. Po ominięciu punktu x znikają dwa odcinki szlaku, a pojawia się jeden. Suma w long long.',
            tags: ['odcinki (L, x), (x, P) → (L, P)', 'kierunek ma znaczenie', 'long long'],
            statement: ['Szlak w górach prowadzi przez n punktów ponumerowanych od 1 do n, w tej kolejności; punkt i leży na wysokości hᵢ. Suma podejść szlaku to suma wszystkich wzniesień między kolejnymi punktami: dla każdej pary sąsiednich punktów a, b (a przed b) dodajesz h_b − h_a, jeśli h_b > h_a, a 0 w przeciwnym razie.',
                'Przewodnik q razy skraca szlak, omijając jeden z punktów (może to być też pierwszy albo ostatni punkt — wtedy szlak zaczyna się albo kończy w następnym). Po każdym skróceniu wypisz sumę podejść szlaku.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n wysokości h₁, …, hₙ.', 'W trzecim wierszu q różnych numerów punktów w kolejności omijania.'],
            output_format: ['q wierszy: suma podejść po kolejnych skróceniach.'],
            constraints: ['2 ≤ n ≤ 8000', '1 ≤ q ≤ min(n, 2500)', '0 ≤ hᵢ ≤ 10⁶'],
            examples: [{ input: '5 2\n3 7 2 8 5\n2 4', note: 'Na starcie podejścia to 4 (z 3 na 7) i 6 (z 2 na 8) — razem 10. Po ominięciu punktu 2 szlak idzie z 3 prosto na 2 (zejście), więc zostaje 6. Po ominięciu punktu 4 idzie z 2 na 5 — podejście 3.' }],
            hint: R`long long podejscie(int a, int b) { if (a < 1 || b > n) return 0; return max(0, h[b] - h[a]); }. Przy omijaniu x: suma -= podejscie(L, x) + podejscie(x, P); suma += podejscie(L, P); i usuń x z listy. Uwaga: podejscie(a, b) to nie to samo co podejscie(b, a) — zawsze najpierw punkt wcześniejszy na szlaku.`,
            tests: (r) => {
                const gen = (n, q, max, typ) => {
                    const hh = Array.from({ length: n }, (_, i) => (typ === 'gora' ? Math.min(max, i * Math.floor(max / n)) : typ === 'piła' ? (i % 2) * max : r.int(0, max)));
                    return `${n} ${q}\n${hh.join(' ')}\n${rozne(r, n, q).join(' ')}`;
                };
                return ['2 1\n0 5\n1', '2 2\n5 0\n2 1', '3 1\n1 9 1\n2', '4 4\n1 2 3 4\n4 1 3 2', gen(10, 5, 20, 'los'), gen(200, 100, 1000, 'los'), gen(8000, 2500, 1000000, 'los'), gen(8000, 2500, 1000000, 'gora'),
                    gen(8000, 2500, 1000000, 'piła'), gen(8000, 2500, 3, 'los'), gen(2500, 2500, 1000000, 'los')];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length !== 3) return 'dane';
                const [n, q] = slowaW(t[0]).map(Number), hh = slowaW(t[1]).map(Number), u = slowaW(t[2]).map(Number);
                if (!calk(n, 2, 8000) || !calk(q, 1, Math.min(n, 2500)) || hh.length !== n || u.length !== q) return 'dane';
                return hh.every((x) => calk(x, 0, 1e6)) && dobreUsuwanie(u, n, q) ? null : 'liczby';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n] = slowaW(t[0]).map(Number), hh = [0, ...slowaW(t[1]).map(Number)], L = pelna(n), out = [];
                const up = (a, b) => (a >= 1 && b <= n ? Math.max(0, hh[b] - hh[a]) : 0);
                let s = 0;
                for (let i = 1; i < n; i++) s += up(i, i + 1);
                for (const x of slowaW(t[2]).map(Number)) { const a = L.poprz[x], b = L.nast[x]; s += up(a, b) - up(a, x) - up(x, b); L.usun(x); out.push(s); }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int n;
int nast[8005], poprz[8005], h[8005];
long long podejscie(int a, int b) {
    if (a < 1 || b > n) return 0;
    return max(0, h[b] - h[a]);
}
int main() {
    int q;
    cin >> n >> q;
    for (int i = 1; i <= n; i++) cin >> h[i];
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    long long suma = 0;
    for (int i = 1; i < n; i++) suma += podejscie(i, i + 1);
    for (int k = 0; k < q; k++) {
        int x;
        cin >> x;
        int L = poprz[x], P = nast[x];
        suma -= podejscie(L, x) + podejscie(x, P);
        suma += podejscie(L, P);
        nast[L] = P;
        poprz[P] = L;
        cout << suma << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-ss-najdluzsza-przerwa', krok: 7, level: 'srednie',
            title: 'Najdłuższa przerwa',
            short: 'Wszystkie przerwy trzymasz w multisecie. Wycięcie drzewa: usuń po jednym wystąpieniu dwóch starych przerw (s.erase(s.find(d))) i wstaw nową. Najdłuższa to *s.rbegin().',
            tags: ['multiset przerw', 's.erase(s.find(d)) — jedno wystąpienie', '*s.rbegin()'],
            statement: ['Znowu n drzew wzdłuż drogi (drzewo i w punkcie pᵢ, p₁ < p₂ < … < pₙ) i q wycięć. Tym razem po każdym wycięciu wypisz długość najdłuższej przerwy między sąsiednimi drzewami, które jeszcze stoją — albo 0, jeśli stoi już tylko jedno drzewo albo żadne.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n liczb p₁, …, pₙ.', 'W trzecim wierszu q różnych numerów drzew w kolejności wycinania.'],
            output_format: ['q wierszy: najdłuższa przerwa po kolejnych wycięciach.'],
            constraints: ['2 ≤ n ≤ 8000', '1 ≤ q ≤ min(n, 3000)', '0 ≤ p₁ < p₂ < … < pₙ ≤ 10⁶'],
            examples: [{ input: '5 3\n0 2 3 7 8\n3 4 1', note: 'Przerwy na starcie: 2, 1, 4, 1. Po wycięciu drzewa 3 przerwy 1 i 4 łączą się w 5. Po wycięciu 4 przerwy 5 i 1 łączą się w 6. Wycięcie drzewa 1 (z brzegu) tylko usuwa przerwę 2 — najdłuższa dalej ma 6.' }],
            hint: R`multiset<int> s; — na start wstaw wszystkie przerwy p[i + 1] - p[i]. Przy wycięciu x: if (L >= 1) s.erase(s.find(p[x] - p[L])); if (P <= n) s.erase(s.find(p[P] - p[x])); if (L >= 1 && P <= n) s.insert(p[P] - p[L]);. Uwaga: s.erase(d) usunęłoby wszystkie przerwy równe d, a s.erase(s.find(d)) — tylko jedną. Wynik: s.empty() ? 0 : *s.rbegin().`,
            tests: (r) => {
                const gen = (n, q, max) => `${n} ${q}\n${rosnace(r, n, max).join(' ')}\n${rozne(r, n, q).join(' ')}`;
                const rowno = (n, q, krok) => `${n} ${q}\n${Array.from({ length: n }, (_, i) => i * krok).join(' ')}\n${rozne(r, n, q).join(' ')}`;
                return ['2 1\n0 5\n1', '2 2\n0 5\n2 1', '3 2\n0 1 3\n2 3', gen(8, 6, 30), gen(100, 100, 1000), gen(8000, 3000, 1000000), gen(8000, 3000, 9000), rowno(8000, 3000, 100), rowno(3000, 3000, 7), gen(5000, 3000, 1000000)];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length !== 3) return 'dane';
                const [n, q] = slowaW(t[0]).map(Number), p = slowaW(t[1]).map(Number), u = slowaW(t[2]).map(Number);
                if (!calk(n, 2, 8000) || !calk(q, 1, Math.min(n, 3000)) || p.length !== n || u.length !== q) return 'dane';
                if (!p.every((x, i) => calk(x, 0, 1e6) && (i === 0 || x > p[i - 1]))) return 'pozycje';
                return dobreUsuwanie(u, n, q) ? null : 'numery';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n] = slowaW(t[0]).map(Number), p = [0, ...slowaW(t[1]).map(Number)], L = pelna(n), out = [];
                for (const x of slowaW(t[2]).map(Number)) {
                    L.usun(x);
                    let m = 0;
                    for (let i = L.nast[0]; i !== L.K && L.nast[i] !== L.K; i = L.nast[i]) m = Math.max(m, p[L.nast[i]] - p[i]);
                    out.push(m);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[8005], poprz[8005], p[8005];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 1; i <= n; i++) cin >> p[i];
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    multiset<int> s;
    for (int i = 1; i < n; i++) s.insert(p[i + 1] - p[i]);
    for (int k = 0; k < q; k++) {
        int x;
        cin >> x;
        int L = poprz[x], P = nast[x];
        if (L >= 1) s.erase(s.find(p[x] - p[L]));
        if (P <= n) s.erase(s.find(p[P] - p[x]));
        if (L >= 1 && P <= n) s.insert(p[P] - p[L]);
        nast[L] = P;
        poprz[P] = L;
        cout << (s.empty() ? 0 : *s.rbegin()) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-ss-rundy', krok: 7, level: 'srednie',
            title: 'Kto ma mniej od sąsiada, odpada',
            short: 'W każdej rundzie najpierw zbierasz wszystkich, którzy odpadają (porównując stan z początku rundy), a dopiero potem ich usuwasz. Inaczej ktoś odpadnie przez sąsiada, który miał zniknąć w tej samej chwili.',
            tags: ['najpierw zbierz, potem usuń', 'rundy aż do zatrzymania', 'porównanie z lewym sąsiadem'],
            statement: ['W rzędzie siedzi n graczy; i-ty od lewej ma pᵢ punktów. Co rundę wszyscy gracze jednocześnie porównują się z graczem siedzącym tuż po ich lewej stronie: kto ma od niego mniej punktów, odpada. Potem pozostali przesuwają się do siebie i zaczyna się następna runda.',
                'Policz, w ilu rundach ktoś odpadł, i wypisz punkty graczy, którzy zostali, od lewej.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb p₁, …, pₙ.'],
            output_format: ['W pierwszym wierszu liczba rund, w których ktoś odpadł.', 'W drugim wierszu punkty graczy, którzy zostali.'],
            constraints: ['1 ≤ n ≤ 3000', '0 ≤ pᵢ ≤ 10⁶'],
            examples: [{ input: '8\n150 180 160 170 165 190 120 200', note: 'W pierwszej rundzie odpadają 160 (mniej niż 180), 165 (mniej niż 170) i 120 (mniej niż 190). Uwaga: 170 porównuje się ze 160 — to, że 160 właśnie odpada, nie ma znaczenia. Zostaje 150 180 170 190 200 i teraz 170 siedzi obok 180 — odpada w drugiej rundzie. W trzeciej nikt nie odpada.' }],
            hint: R`Runda: vector<int> odpada; for (int i = nast[0]; i != n + 1; i = nast[i]) if (poprz[i] != 0 && p[i] < p[poprz[i]]) odpada.push_back(i);. Jeśli odpada jest puste — koniec. Inaczej usuń wszystkich z odpada (dopiero teraz!) i policz rundę. Każda runda przechodzi cały rząd, ale przy n ≤ 3000 to wystarczy.`,
            tests: (r) => {
                const gen = (n, max) => `${n}\n${r.arr(n, 0, max).join(' ')}`;
                const ciagTxt = (t) => `${t.length}\n${t.join(' ')}`;
                return ['1\n5', '2\n5 4', '2\n4 5', '3\n7 7 7', '3\n300 200 250', gen(10, 9), gen(100, 1000), gen(3000, 1000000), gen(3000, 5), ciagTxt([1000000, ...Array.from({ length: 2999 }, (_, i) => i)]),
                    ciagTxt(Array.from({ length: 3000 }, (_, i) => 3000 - i)), ciagTxt(Array.from({ length: 3000 }, (_, i) => (i % 50) * 1000 + (i % 7)))];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 3000) || t.length !== n + 1) return 'dane'; return t.slice(1).every((x) => calk(x, 0, 1e6)) ? null : 'punkty'; },
            solve: (inp) => { const t = nums(inp); const [r, a] = rundyNaiwnie(t.slice(1)); return `${r}\n${a.join(' ')}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005], p[3005];
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) cin >> p[i];
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    int rundy = 0;
    while (true) {
        vector<int> odpada;
        for (int i = nast[0]; i != n + 1; i = nast[i])
            if (poprz[i] != 0 && p[i] < p[poprz[i]]) odpada.push_back(i);
        if (odpada.empty()) break;
        for (int x : odpada) {
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
        }
        rundy++;
    }
    cout << rundy << "\n";
    for (int i = nast[0]; i != n + 1; i = nast[i]) cout << p[i] << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-ss-najmniejszy-do-sasiada', krok: 7, level: 'srednie',
            title: 'Rybki w rurze',
            short: 'Kolejność zjadania znasz z góry — od najmniejszej rybki — więc wystarczy posortować numery po rozmiarze. Lista podpowiada, kto w tej chwili pływa obok zjadanej rybki.',
            tags: ['sortowanie numerów po wartości', 'sąsiedzi w chwili usunięcia', 'mniejszy z dwóch sąsiadów'],
            statement: ['W wąskiej rurze pływa n rybek ustawionych w rzędzie; rybka i ma rozmiar rᵢ, a wszystkie rozmiary są różne. Co sekundę najmniejszą rybkę w rurze zjada jej mniejszy sąsiad (albo jedyny sąsiad, jeśli zjadana rybka jest z brzegu); sąsiad od tego nie rośnie. Gdy w rurze zostaje jedna rybka, nic się już nie dzieje.',
                'Dla każdej rybki od 1 do n wypisz numer rybki, która ją zjadła — albo 0 dla rybki, która przetrwała.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n różnych rozmiarów r₁, …, rₙ.'],
            output_format: ['Jeden wiersz: n liczb — kto zjadł rybkę 1, rybkę 2, …, rybkę n.'],
            constraints: ['1 ≤ n ≤ 5000', 'Rozmiary są różnymi liczbami od 1 do 10⁹.'],
            examples: [{ input: '6\n5 2 9 1 7 3', note: 'Najpierw ginie rybka 4 (rozmiar 1) — jej sąsiedzi to 3 (rozmiar 9) i 5 (rozmiar 7), więc zjada ją rybka 5. Potem rybka 2 — między 1 a 3, zjada ją 1. Rybka 6 ma już tylko sąsiada 5. Rybkę 1 zjada 3, rybkę 5 — też 3, a rybka 3 przetrwa.' }],
            hint: R`vector<pair<int, int>> t; t.push_back({r[i], i}); sort(t.begin(), t.end()); — teraz t[k].second to numer k-tej najmniejszej rybki. Dla każdej poza ostatnią: int L = poprz[x], P = nast[x]; jeśli L == 0, zjada P; jeśli P == n + 1, zjada L; inaczej ten z nich, który ma mniejszy rozmiar. Potem usuń x z listy.`,
            tests: (r) => {
                const gen = (n, max) => `${n}\n${rozneWartosci(r, n, max).join(' ')}`;
                const ciagTxt = (t) => `${t.length}\n${t.join(' ')}`;
                return ['1\n7', '2\n1 2', '2\n2 1', '3\n2 1 3', gen(10, 20), gen(100, 1000000000), gen(5000, 1000000000), gen(5000, 5000), ciagTxt(Array.from({ length: 5000 }, (_, i) => i + 1)), ciagTxt(Array.from({ length: 5000 }, (_, i) => (i % 2 ? i + 1 : 10000 - i)))];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 5000) || t.length !== n + 1) return 'dane'; const r = t.slice(1); return r.every((x) => calk(x, 1, 1e9)) && new Set(r).size === n ? null : 'rozmiary'; },
            solve: (inp) => {
                const t = nums(inp), n = t[0], rr = [0, ...t.slice(1)], L = pelna(n), kto = new Array(n + 1).fill(0);
                const kol = Array.from({ length: n }, (_, i) => i + 1).sort((a, b) => rr[a] - rr[b]);
                for (const x of kol.slice(0, n - 1)) { const a = L.poprz[x], b = L.nast[x]; kto[x] = a === 0 ? b : b === L.K ? a : rr[a] < rr[b] ? a : b; L.usun(x); }
                return kto.slice(1).join(' ');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005], poprz[5005], r[5005], kto[5005];
int main() {
    int n;
    cin >> n;
    vector<pair<int, int>> t;
    for (int i = 1; i <= n; i++) {
        cin >> r[i];
        t.push_back({r[i], i});
        kto[i] = 0;
    }
    sort(t.begin(), t.end());
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    for (int k = 0; k + 1 < n; k++) {
        int x = t[k].second;
        int L = poprz[x], P = nast[x];
        if (L == 0) kto[x] = P;
        else if (P == n + 1) kto[x] = L;
        else kto[x] = (r[L] < r[P] ? L : P);
        nast[L] = P;
        poprz[P] = L;
    }
    for (int i = 1; i <= n; i++) cout << kto[i] << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-ss-rundy-szybko', krok: 7, level: 'trudne',
            title: 'Kto ma mniej od sąsiada — milion graczy',
            short: 'W następnej rundzie odpaść może tylko ktoś, komu właśnie zmienił się lewy sąsiad — czyli gracz siedzący tuż za kimś, kto odpadł. Zamiast całego rzędu sprawdzasz tylko tych kandydatów.',
            tags: ['kandydaci na następną rundę', 'O(n) zamiast O(n²)', 'generator danych'],
            statement: ['Zasady jak w zadaniu „Kto ma mniej od sąsiada, odpada”: co rundę wszyscy gracze, którzy mają mniej punktów niż gracz siedzący tuż po ich lewej stronie, jednocześnie odpadają. Tym razem w rzędzie może siedzieć milion graczy, a punkty daje generator: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m, a i-ty gracz ma xᵢ punktów.',
                'Wypisz, w ilu rundach ktoś odpadł, i ilu graczy zostało. Uwaga: rund może być prawie milion, więc przeglądanie całego rzędu w każdej rundzie będzie za wolne. Iloczyn xᵢ₋₁ · a licz w long long.'],
            input_format: ['Jeden wiersz: liczby n, s, a, b, m.'],
            output_format: ['Dwie liczby: liczba rund, w których ktoś odpadł, i liczba graczy, którzy zostali.'],
            constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '9 1 1 3 10', note: 'Generator daje punkty 1 4 7 0 3 6 9 2 5. W pierwszej rundzie odpadają 0 (mniej niż 7) i 2 (mniej niż 9). Teraz 3 siedzi obok 7, a 5 obok 9 — odpadają w drugiej rundzie. W trzeciej odpada 6 (obok 7). Zostają 1 4 7 9: trzy rundy, czterech graczy.' }],
            hint: R`Runda 1: kandydaci to gracze od 2 do n. Z kandydatów wybierz tych, którzy jeszcze siedzą i mają mniej niż lewy sąsiad: if (!odpadl[c] && poprz[c] != 0 && p[c] < p[poprz[c]]) { odpadl[c] = true; odpada.push_back(c); } — oznaczenie od razu chroni przed powtórkami. Usuń wszystkich z odpada, a nowymi kandydatami są ci, którzy siedzą teraz tuż za nimi: c = nast[x], jeśli c != n + 1 i !odpadl[c].`,
            tests: (r) => {
                const los = (n, m) => `${n} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 5 1 1 10', '2 3 1 1 10', '2 4 1 9 10', '5 0 1 0 7', '1000000 999999999 1 1 1000000000', los(1000000, 1000000000), los(1000000, 1000), `1000000 500000 1 ${1000000 - 1} 1000000`,
                    '1000000 3 1 7 1000', '1000000 123 1 999 1000003', los(500000, 10), '999999 0 1 1 999999', los(1000000, 2)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 5) return 'dane'; const [n, s, a, b, m] = t; return calk(n, 1, 1e6) && calk(m, 1, 1e9) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => { const [n, s, a, b, m] = nums(inp); const [rundy, ile] = rundySzybko(ciag(n, s, a, b, m)); return `${rundy} ${ile}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 1000005;
int nast[N], poprz[N];
long long p[N];
bool odpadl[N];
int main() {
    long long n, s, a, b, m;
    cin >> n >> s >> a >> b >> m;
    long long x = s;
    for (int i = 1; i <= n; i++) {
        if (i > 1) x = (x * a + b) % m;
        p[i] = x;
        odpadl[i] = false;
    }
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    vector<int> kandydaci;
    for (int i = 2; i <= n; i++) kandydaci.push_back(i);
    int rundy = 0, zostalo = n;
    while (true) {
        vector<int> odpada;
        for (int c : kandydaci)
            if (!odpadl[c] && poprz[c] != 0 && p[c] < p[poprz[c]]) {
                odpadl[c] = true;
                odpada.push_back(c);
            }
        if (odpada.empty()) break;
        rundy++;
        for (int y : odpada) {
            nast[poprz[y]] = nast[y];
            poprz[nast[y]] = poprz[y];
            zostalo--;
        }
        kandydaci.clear();
        for (int y : odpada) {
            int c = nast[y];
            if (c != n + 1 && !odpadl[c]) kandydaci.push_back(c);
        }
    }
    cout << rundy << " " << zostalo << "\n";
    return 0;
}`,
        },
        {
            id: 'li-ss-kopiec-i-lista', krok: 7, level: 'trudne',
            title: 'Sklejanie kamieni',
            short: 'Kopiec podaje najlżejszą parę sąsiadów, ale po sklejeniu część wpisów w kopcu jest już nieaktualna. Nie usuwasz ich — przy zdjęciu z kopca sprawdzasz, czy para wciąż wygląda tak samo.',
            tags: ['kopiec z leniwym usuwaniem', 'czy wpis jest aktualny?', 'lista po sklejeniu'],
            statement: ['W rzędzie leży n kamieni; kamień i waży wᵢ. Dopóki zostało więcej niż jeden kamień, sklejasz dwa sąsiednie kamienie o najmniejszej łącznej wadze — a jeśli takich par jest kilka, tę, która leży najbardziej na lewo. Powstały kamień leży w tym samym miejscu i waży tyle, co oba razem. Każde sklejenie kosztuje tyle, ile waży nowy kamień.',
                'Wagi daje generator: x₁ = s, xᵢ = (xᵢ₋₁ · a + b) mod m, a wᵢ = xᵢ + 1. Wypisz łączny koszt wszystkich sklejeń.'],
            input_format: ['Jeden wiersz: liczby n, s, a, b, m.'],
            output_format: ['Jedna liczba — łączny koszt.'],
            constraints: ['1 ≤ n ≤ 200 000', '1 ≤ m ≤ 10⁶', '0 ≤ s, a, b < m'],
            examples: [{ input: '5 0 4 1 10', note: 'Generator daje 0, 1, 5, 1, 5, więc kamienie ważą 1 2 6 2 6. Najlżejsza para to 1 + 2 = 3: zostaje 3 6 2 6. Teraz pary 6 + 2 i 2 + 6 ważą po 8 — sklejamy tę bardziej na lewo: 3 8 6. Potem 3 + 8 = 11 i na koniec 11 + 6 = 17. Koszt: 3 + 8 + 11 + 17 = 39.' }],
            hint: R`priority_queue<pair<long long, pair<int, int>>, vector<pair<long long, pair<int, int>>>, greater<pair<long long, pair<int, int>>>> pq; — wpis to {suma, {i, j}}, czyli para sąsiadów i (lewy) i j (prawy). Remisy rozstrzyga samo i: mniejszy numer leży bardziej na lewo. Po zdjęciu wpisu sprawdź: if (!jest[i] || !jest[j] || nast[i] != j || suma != w[i] + w[j]) continue;. Sklejenie: w[i] = suma; usuń j z listy i wrzuć do kopca nowe pary (poprz[i], i) oraz (i, nast[i]).`,
            tests: (r) => {
                const los = (n, m) => `${n} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 0 0 0 1', '2 0 0 0 1', '3 2 1 1 5', '4 0 0 0 1', los(10, 10), los(100, 1000), los(200000, 1000000), '200000 0 0 0 1', '200000 0 1 1 1000000', `200000 ${999999} 1 ${999999} 1000000`, los(200000, 3), los(150000, 999983)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 5) return 'dane'; const [n, s, a, b, m] = t; return calk(n, 1, 200000) && calk(m, 1, 1e6) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => { const [n, s, a, b, m] = nums(inp); return String(sklejanie(Array.from(ciag(n, s, a, b, m), (x) => x + 1))); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 200005;
int nast[N], poprz[N];
long long w[N];
bool jest[N];
int main() {
    long long n, s, a, b, m;
    cin >> n >> s >> a >> b >> m;
    long long x = s;
    for (int i = 1; i <= n; i++) {
        if (i > 1) x = (x * a + b) % m;
        w[i] = x + 1;
        jest[i] = true;
    }
    for (int i = 0; i <= n; i++) {
        nast[i] = i + 1;
        poprz[i + 1] = i;
    }
    priority_queue<pair<long long, pair<int, int>>, vector<pair<long long, pair<int, int>>>, greater<pair<long long, pair<int, int>>>> pq;
    for (int i = 1; i < n; i++) pq.push({w[i] + w[i + 1], {i, i + 1}});
    long long koszt = 0;
    while (!pq.empty()) {
        auto [suma, para] = pq.top();
        pq.pop();
        auto [i, j] = para;
        if (!jest[i] || !jest[j] || nast[i] != j || suma != w[i] + w[j]) continue;
        koszt += suma;
        w[i] = suma;
        jest[j] = false;
        nast[i] = nast[j];
        poprz[nast[j]] = i;
        if (poprz[i] != 0) pq.push({w[poprz[i]] + w[i], {poprz[i], i}});
        if (nast[i] != n + 1) pq.push({w[i] + w[nast[i]], {i, nast[i]}});
    }
    cout << koszt << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 8 · wiele list naraz
        {
            id: 'li-wl-grupy-ocen', krok: 8, level: 'latwe',
            title: 'Kubełki z ocenami',
            short: 'Sześć list, po jednej na każdą ocenę: list<string> grupa[7]; i grupa[ocena].push_back(imie). W każdej grupie kolejność zostaje taka jak na wejściu.',
            tags: ['tablica list: list<string> grupa[7]', 'kubełki', 'kolejność z wejścia'],
            statement: ['Nauczycielka ma listę n uczniów z ocenami ze sprawdzianu (od 1 do 6). Chce wywiesić wyniki w grupach: osobno szóstki, osobno piątki i tak dalej — od 6 do 1. W każdej grupie uczniowie mają być w tej samej kolejności co na jej liście.',
                'Dla każdej oceny od 6 do 1 wypisz wiersz: ocenę, dwukropek i imiona uczniów z tą oceną — albo ocenę, dwukropek i myślnik, jeśli nikt jej nie dostał.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z kolejnych n wierszy imię ucznia i jego ocena.'],
            output_format: ['Sześć wierszy — dla ocen od 6 do 1 — w formacie opisanym wyżej.'],
            constraints: ['1 ≤ n ≤ 2000', 'Imiona składają się z 1–12 liter alfabetu łacińskiego (mogą się powtarzać).', 'Oceny są od 1 do 6.'],
            examples: [{ input: '6\nAla 5\nBartek 3\nCelina 5\nDarek 6\nEwa 3\nFranek 5', note: 'Szóstkę ma tylko Darek, piątki — Ala, Celina i Franek (w kolejności z listy), trójki — Bartek i Ewa. Czwórek, dwójek i jedynek nie ma nikt.' }],
            hint: R`list<string> grupa[7]; for (…) { cin >> imie >> ocena; grupa[ocena].push_back(imie); }. Potem for (int o = 6; o >= 1; o--) { cout << o << ":"; if (grupa[o].empty()) cout << " -"; for (const string& s : grupa[o]) cout << " " << s; cout << "\n"; }.`,
            tests: (r) => {
                const gen = (n, w) => `${n}\n${Array.from({ length: n }, () => `${r.pick(IMIONA)} ${losWaga(r, w) + 1}`).join('\n')}`;
                return ['1\nAla 6', '2\nOla 1\nOla 1', '6\nA 1\nB 2\nC 3\nD 4\nE 5\nF 6', gen(10, [1, 1, 1, 1, 1, 1]), gen(100, [1, 2, 3, 3, 2, 1]), gen(2000, [1, 1, 2, 3, 2, 1]), gen(2000, [0, 0, 1, 0, 0, 0]), gen(500, [5, 0, 0, 0, 0, 1])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), n = Number(t[0]); if (!calk(n, 1, 2000) || t.length !== n + 1) return 'dane';
                return t.slice(1).every((w) => { const p = slowaW(w); return p.length === 2 && /^[A-Za-z]{1,12}$/.test(p[0]) && calk(Number(p[1]), 1, 6); }) ? null : 'wiersz';
            },
            solve: (inp) => {
                const g = [[], [], [], [], [], [], []];
                for (const w of linie(inp.trim()).slice(1)) { const [s, o] = slowaW(w); g[Number(o)].push(s); }
                return [6, 5, 4, 3, 2, 1].map((o) => `${o}: ${g[o].length ? g[o].join(' ') : '-'}`).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    list<string> grupa[7];
    for (int i = 0; i < n; i++) {
        string imie;
        int ocena;
        cin >> imie >> ocena;
        grupa[ocena].push_back(imie);
    }
    for (int o = 6; o >= 1; o--) {
        cout << o << ":";
        if (grupa[o].empty()) cout << " -";
        for (const string& s : grupa[o]) cout << " " << s;
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-wl-sasiedzi-w-grafie', krok: 8, level: 'latwe',
            title: 'Listy sąsiedztwa na tablicach',
            short: 'Wszystkie listy w trzech tablicach: glowa[v] to pierwszy wpis listy wierzchołka v, a nast[e] — następny wpis tej samej listy. Nowy wpis wchodzi na początek, więc sąsiedzi wychodzą od najnowszego.',
            tags: ['glowa[v], nast[e], dokad[e]', 'wstawianie na początek listy', 'krawędź = dwa wpisy'],
            statement: ['Graf ma n wierzchołków i m krawędzi (nieskierowanych), które dostajesz po kolei. Zapisz je w listach sąsiedztwa zbudowanych na tablicach: każda nowa krawędź u–v trafia na początek listy u (jako sąsiad v) i na początek listy v (jako sąsiad u).',
                'Dla każdego wierzchołka od 1 do n wypisz jego numer, dwukropek i sąsiadów w kolejności z jego listy — czyli od krawędzi dodanej najpóźniej do dodanej najwcześniej.'],
            input_format: ['W pierwszym wierszu liczby n i m.', 'W każdym z kolejnych m wierszy krawędź: dwa różne wierzchołki u i v.'],
            output_format: ['n wierszy: numer wierzchołka, dwukropek i jego sąsiedzi (po dwukropku nic, jeśli wierzchołek nie ma sąsiadów).'],
            constraints: ['1 ≤ n ≤ 1000', '0 ≤ m ≤ 2000', 'Między dwoma wierzchołkami może być kilka krawędzi.'],
            examples: [{ input: '4 4\n1 2\n1 3\n3 4\n2 3', note: 'Wierzchołek 1 dostał najpierw sąsiada 2, potem 3 — na liście najnowszy jest pierwszy: 3 2. Wierzchołek 3 dostawał kolejno 1, 4 i 2, więc jego lista to 2 4 1.' }],
            hint: R`int glowa[1005], nast[4005], dokad[4005], ile = 0; — glowa wypełnij zerami (0 = koniec listy). Dodanie wpisu u → v: ile++; dokad[ile] = v; nast[ile] = glowa[u]; glowa[u] = ile;. Każdą krawędź dodaj dwa razy: u → v i v → u. Spacer po liście v: for (int e = glowa[v]; e != 0; e = nast[e]) cout << " " << dokad[e];.`,
            tests: (r) => {
                const gen = (n, m) => `${n} ${m}` + (m ? '\n' + Array.from({ length: m }, () => { const u = r.int(1, n); let v; do { v = r.int(1, n); } while (v === u); return `${u} ${v}`; }).join('\n') : '');
                return ['1 0', '2 1\n1 2', '3 3\n1 2\n1 2\n2 3', '5 0', gen(6, 8), gen(50, 120), gen(1000, 2000), gen(30, 2000), gen(1000, 300), gen(2, 2000)];
            },
            check: (inp) => {
                const t = nums(inp), [n, m] = t; if (!calk(n, 1, 1000) || !calk(m, 0, 2000) || t.length !== 2 + 2 * m) return 'dane';
                for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; if (!calk(u, 1, n) || !calk(v, 1, n) || u === v) return 'krawedz'; }
                return null;
            },
            solve: (inp) => {
                const t = nums(inp), [n, m] = t, g = Array.from({ length: n + 1 }, () => []);
                for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; g[u].unshift(v); g[v].unshift(u); }
                return Array.from({ length: n }, (_, i) => `${i + 1}:${g[i + 1].map((x) => ' ' + x).join('')}`).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int glowa[1005], nast[4005], dokad[4005];
int main() {
    int n, m;
    cin >> n >> m;
    for (int v = 1; v <= n; v++) glowa[v] = 0;
    int ile = 0;
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        ile++;
        dokad[ile] = v;
        nast[ile] = glowa[u];
        glowa[u] = ile;
        ile++;
        dokad[ile] = u;
        nast[ile] = glowa[v];
        glowa[v] = ile;
    }
    for (int v = 1; v <= n; v++) {
        cout << v << ":";
        for (int e = glowa[v]; e != 0; e = nast[e]) cout << " " << dokad[e];
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-wl-kolejki-do-kas', krok: 8, level: 'srednie',
            title: 'Kolejki do kas',
            short: 'Każda kasa to osobna list<int>. Gdy kasę zamykają, cała jej kolejka przechodzi na koniec innej jednym splice: kol[t].splice(kol[t].end(), kol[j]) — w O(1), bez przepisywania klientów po jednym.',
            tags: ['vector<list<int>> kol(k + 1)', 'splice całej listy', 'front() i pop_front()'],
            statement: ['W sklepie jest k kas ponumerowanych od 1 do k. Wykonaj q poleceń:',
                'STAJE x j — klient x staje na końcu kolejki do kasy j; OBSLUZ j — kasa j obsługuje pierwszego klienta ze swojej kolejki: wypisz jego numer albo PUSTO, jeśli kolejka jest pusta; ZAMYKA j t — kasa j się zamyka, a cała jej kolejka, w tej samej kolejności, przechodzi na koniec kolejki do kasy t (później kasa j może znowu przyjmować klientów).',
                'Na koniec wypisz dla każdej kasy od 1 do k jej numer, dwukropek i numery klientów w jej kolejce.'],
            input_format: ['W pierwszym wierszu liczby k i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego OBSLUZ jeden wiersz: numer klienta albo PUSTO.', 'Potem k wierszy: numer kasy, dwukropek i klienci z jej kolejki.'],
            constraints: ['1 ≤ k ≤ 100', '1 ≤ q ≤ 4000', '1 ≤ x ≤ 10 000', 'W poleceniu ZAMYKA j ≠ t.'],
            examples: [{ input: '3 9\nSTAJE 5 1\nSTAJE 7 1\nSTAJE 2 2\nOBSLUZ 2\nSTAJE 9 2\nZAMYKA 1 2\nOBSLUZ 2\nSTAJE 4 1\nOBSLUZ 3', note: 'Kasa 2 obsługuje klienta 2, potem dochodzi 9. Kasa 1 się zamyka: jej klienci 5 i 7 stają za 9. Kasa 2 obsługuje 9, a do pustej już kasy 1 przychodzi 4. Kasa 3 nie ma nikogo — PUSTO.' }],
            hint: R`vector<list<int>> kol(k + 1);. STAJE: kol[j].push_back(x); OBSLUZ: if (kol[j].empty()) cout << "PUSTO\n"; else { cout << kol[j].front() << "\n"; kol[j].pop_front(); } ZAMYKA: kol[t].splice(kol[t].end(), kol[j]); — po tym kol[j] jest pusta, a jej klienci stoją na końcu kol[t].`,
            tests: (r) => {
                const gen = (k, q, w) => `${k} ${q}\n${Array.from({ length: q }, () => {
                    const c = losWaga(r, w), j = r.int(1, k);
                    if (c === 0 || k === 1 && c === 2) return `STAJE ${r.int(1, 10000)} ${j}`;
                    if (c === 1) return `OBSLUZ ${j}`;
                    let t; do { t = r.int(1, k); } while (t === j);
                    return `ZAMYKA ${j} ${t}`;
                }).join('\n')}`;
                return ['1 1\nOBSLUZ 1', '1 2\nSTAJE 3 1\nOBSLUZ 1', '2 3\nSTAJE 1 1\nZAMYKA 1 2\nZAMYKA 2 1', gen(3, 20, [3, 2, 1]), gen(5, 200, [3, 2, 1]), gen(100, 4000, [5, 3, 1]), gen(2, 4000, [3, 2, 2]), gen(10, 4000, [6, 1, 1]), gen(100, 4000, [2, 2, 0.1]), gen(1, 4000, [1, 1, 0])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [k, q] = slowaW(t[0]).map(Number); if (!calk(k, 1, 100) || !calk(q, 1, 4000) || t.length !== q + 1) return 'dane';
                for (const w of t.slice(1)) {
                    const p = slowaW(w), a = Number(p[1]), b = Number(p[2]);
                    const ok = p[0] === 'STAJE' ? p.length === 3 && calk(a, 1, 10000) && calk(b, 1, k) : p[0] === 'OBSLUZ' ? p.length === 2 && calk(a, 1, k) : p[0] === 'ZAMYKA' && p.length === 3 && calk(a, 1, k) && calk(b, 1, k) && a !== b;
                    if (!ok) return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [k] = slowaW(t[0]).map(Number), kol = Array.from({ length: k + 1 }, () => []), out = [];
                for (const w of t.slice(1)) {
                    const [c, a, b] = slowaW(w);
                    if (c === 'STAJE') kol[Number(b)].push(a); else if (c === 'OBSLUZ') out.push(kol[Number(a)].length ? kol[Number(a)].shift() : 'PUSTO'); else { kol[Number(b)].push(...kol[Number(a)]); kol[Number(a)] = []; }
                }
                for (let j = 1; j <= k; j++) out.push(`${j}:${kol[j].map((x) => ' ' + x).join('')}`);
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int k, q;
    cin >> k >> q;
    vector<list<int>> kol(k + 1);
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "STAJE") {
            int x, j;
            cin >> x >> j;
            kol[j].push_back(x);
        } else if (cmd == "OBSLUZ") {
            int j;
            cin >> j;
            if (kol[j].empty()) {
                cout << "PUSTO\n";
            } else {
                cout << kol[j].front() << "\n";
                kol[j].pop_front();
            }
        } else {
            int j, t;
            cin >> j >> t;
            kol[t].splice(kol[t].end(), kol[j]);
        }
    }
    for (int j = 1; j <= k; j++) {
        cout << j << ":";
        for (int x : kol[j]) cout << " " << x;
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-wl-bfs-na-listach', krok: 8, level: 'srednie',
            title: 'BFS na tablicach glowa i nast',
            short: 'Listy sąsiedztwa na tablicach i zwykła kolejka. Sąsiadów v odwiedzasz pętlą for (int e = glowa[v]; e != 0; e = nast[e]) — kolejność jest inna niż w vectorze, ale odległości wychodzą te same.',
            tags: ['BFS na listach z tablic', 'odległość = liczba krawędzi', '-1 dla nieosiągalnych'],
            statement: ['Sieć ma n skrzyżowań i m dwukierunkowych ulic. Dla każdego skrzyżowania policz, przez ile co najmniej ulic trzeba przejść, żeby dojść do niego ze skrzyżowania 1 — albo wypisz -1, jeśli się nie da.',
                'Zapisz sieć w listach sąsiedztwa zbudowanych na tablicach glowa, nast i dokad, tak jak w poprzednim zadaniu.'],
            input_format: ['W pierwszym wierszu liczby n i m.', 'W każdym z kolejnych m wierszy ulica: dwa różne skrzyżowania u i v.'],
            output_format: ['Jeden wiersz: n odległości dla skrzyżowań od 1 do n.'],
            constraints: ['1 ≤ n ≤ 5000', '0 ≤ m ≤ 8000'],
            examples: [{ input: '6 5\n1 2\n2 3\n1 4\n4 3\n3 5', note: 'Do 2 i 4 prowadzi jedna ulica, do 3 — dwie (przez 2 albo przez 4), do 5 — trzy. Do skrzyżowania 6 nie prowadzi żadna ulica: -1.' }],
            hint: R`int odl[5005]; — wypełnij -1, odl[1] = 0; queue<int> kolejka; kolejka.push(1);. Dopóki kolejka niepusta: int v = kolejka.front(); kolejka.pop(); for (int e = glowa[v]; e != 0; e = nast[e]) { int u = dokad[e]; if (odl[u] == -1) { odl[u] = odl[v] + 1; kolejka.push(u); } }. Tablice nast i dokad muszą mieć miejsce na 2m wpisów.`,
            tests: (r) => {
                const gen = (n, m) => `${n} ${m}` + (m ? '\n' + Array.from({ length: m }, () => { const u = r.int(1, n); let v; do { v = r.int(1, n); } while (v === u); return `${u} ${v}`; }).join('\n') : '');
                const sciezka = (n) => `${n} ${n - 1}\n${r.shuffle(Array.from({ length: n - 1 }, (_, i) => `${i + 1} ${i + 2}`)).join('\n')}`;
                return ['1 0', '2 0', '2 1\n2 1', '4 3\n4 3\n3 2\n2 1', gen(10, 12), gen(100, 150), gen(5000, 8000), gen(5000, 4000), sciezka(5000), gen(5000, 2500), gen(300, 8000)];
            },
            check: (inp) => {
                const t = nums(inp), [n, m] = t; if (!calk(n, 1, 5000) || !calk(m, 0, 8000) || t.length !== 2 + 2 * m) return 'dane';
                for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; if (!calk(u, 1, n) || !calk(v, 1, n) || u === v) return 'ulica'; }
                return null;
            },
            solve: (inp) => {
                const t = nums(inp), [n, m] = t, g = Array.from({ length: n + 1 }, () => []);
                for (let i = 0; i < m; i++) { const u = t[2 + 2 * i], v = t[3 + 2 * i]; g[u].push(v); g[v].push(u); }
                const odl = new Array(n + 1).fill(-1), kol = [1];
                odl[1] = 0;
                for (let i = 0; i < kol.length; i++) for (const u of g[kol[i]]) if (odl[u] === -1) { odl[u] = odl[kol[i]] + 1; kol.push(u); }
                return odl.slice(1).join(' ');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int glowa[5005], nast[16005], dokad[16005], odl[5005];
int main() {
    int n, m;
    cin >> n >> m;
    for (int v = 1; v <= n; v++) {
        glowa[v] = 0;
        odl[v] = -1;
    }
    int ile = 0;
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        ile++;
        dokad[ile] = v;
        nast[ile] = glowa[u];
        glowa[u] = ile;
        ile++;
        dokad[ile] = u;
        nast[ile] = glowa[v];
        glowa[v] = ile;
    }
    queue<int> kolejka;
    odl[1] = 0;
    kolejka.push(1);
    while (!kolejka.empty()) {
        int v = kolejka.front();
        kolejka.pop();
        for (int e = glowa[v]; e != 0; e = nast[e]) {
            int u = dokad[e];
            if (odl[u] == -1) {
                odl[u] = odl[v] + 1;
                kolejka.push(u);
            }
        }
    }
    for (int v = 1; v <= n; v++) cout << odl[v] << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-wl-przepinanie-wagonow', krok: 8, level: 'srednie',
            title: 'Przepinanie wagonów',
            short: 'Każdy pociąg ma glowa[j] i ogon[j], a wagony — wspólne nast i poprz. Odczepienie wagonu x z resztą za nim i doczepienie do innego pociągu to kilka przypisań — bez chodzenia po wagonach. Uwaga na puste pociągi.',
            tags: ['glowa[j] i ogon[j] każdej listy', 'przenoszenie końcówki listy', 'pusta lista: glowa = 0'],
            statement: ['Na stacji stoi n pociągów; na początku pociąg j składa się z jednego wagonu numer j. Wykonaj q poleceń przepięcia. Polecenie x A B oznacza: wagon x jest teraz w pociągu A; odczep go razem ze wszystkimi wagonami, które stoją za nim, i doczep ten kawałek (w tej samej kolejności) na koniec pociągu B.',
                'Pociąg może przy tym zostać pusty, a pusty pociąg może później dostać wagony. Na koniec wypisz wszystkie niepuste pociągi w kolejności numerów: numer pociągu, dwukropek i jego wagony od początku.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy liczby x, A i B.'],
            output_format: ['Dla każdego niepustego pociągu jeden wiersz: numer, dwukropek i wagony od początku.'],
            constraints: ['2 ≤ n ≤ 2000', '1 ≤ q ≤ 5000', 'A ≠ B, a wagon x naprawdę jest w pociągu A.'],
            examples: [{ input: '5 4\n1 1 2\n3 3 2\n1 2 4\n4 4 5', note: 'Wagon 1 idzie na koniec pociągu 2 (2 1), potem wagon 3 też (2 1 3). Trzecie polecenie odczepia od pociągu 2 wagon 1 razem z 3 i doczepia do pociągu 4: 4 1 3. Na koniec cały pociąg 4 przechodzi za wagon 5: 5 4 1 3.' }],
            hint: R`int koniec = ogon[A]; — ostatni wagon przepinanego kawałka. Odczepienie: if (x == glowa[A]) glowa[A] = ogon[A] = 0; else { ogon[A] = poprz[x]; nast[poprz[x]] = 0; }. Doczepienie: if (glowa[B] == 0) { glowa[B] = x; poprz[x] = 0; } else { nast[ogon[B]] = x; poprz[x] = ogon[B]; } ogon[B] = koniec;. 0 oznacza tu „nic”.`,
            tests: (r) => {
                const gen = (n, q, pCaly) => {
                    const poc = Array.from({ length: n + 1 }, (_, j) => (j ? [j] : [])), gdzie = Array.from({ length: n + 1 }, (_, j) => j), out = [];
                    for (let i = 0; i < q; i++) {
                        const x = r.int(1, n), A = gdzie[x], idx = r() < pCaly ? 0 : poc[A].indexOf(x), xx = poc[A][idx];
                        let B; do { B = r() < 0.7 ? gdzie[r.int(1, n)] : r.int(1, n); } while (B === A);
                        const kaw = poc[A].splice(idx);
                        for (const w of kaw) gdzie[w] = B;
                        poc[B].push(...kaw);
                        out.push(`${xx} ${A} ${B}`);
                    }
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['2 1\n1 1 2', '2 2\n2 2 1\n1 1 2', '3 3\n1 1 2\n2 2 3\n3 3 1', gen(5, 10, 0.3), gen(20, 100, 0.3), gen(2000, 5000, 0.2), gen(2000, 5000, 0.8), gen(50, 5000, 0.1), gen(2000, 1000, 0.5), gen(2, 5000, 0.5)];
            },
            check: (inp) => {
                const t = nums(inp), [n, q] = t; if (!calk(n, 2, 2000) || !calk(q, 1, 5000) || t.length !== 2 + 3 * q) return 'dane';
                const poc = Array.from({ length: n + 1 }, (_, j) => (j ? [j] : [])), gdzie = Array.from({ length: n + 1 }, (_, j) => j);
                for (let i = 0; i < q; i++) {
                    const x = t[2 + 3 * i], A = t[3 + 3 * i], B = t[4 + 3 * i];
                    if (!calk(x, 1, n) || !calk(A, 1, n) || !calk(B, 1, n) || A === B || gdzie[x] !== A) return 'polecenie';
                    const kaw = poc[A].splice(poc[A].indexOf(x));
                    for (const w of kaw) gdzie[w] = B;
                    poc[B].push(...kaw);
                }
                return null;
            },
            solve: (inp) => {
                const t = nums(inp), [n, q] = t, poc = Array.from({ length: n + 1 }, (_, j) => (j ? [j] : []));
                for (let i = 0; i < q; i++) { const x = t[2 + 3 * i], A = t[3 + 3 * i], B = t[4 + 3 * i]; poc[B].push(...poc[A].splice(poc[A].indexOf(x))); }
                const out = [];
                for (let j = 1; j <= n; j++) if (poc[j].length) out.push(`${j}: ${poc[j].join(' ')}`);
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 2005;
int nast[N], poprz[N], glowa[N], ogon[N];
int main() {
    int n, q;
    cin >> n >> q;
    for (int j = 1; j <= n; j++) {
        glowa[j] = ogon[j] = j;
        nast[j] = poprz[j] = 0;
    }
    for (int i = 0; i < q; i++) {
        int x, A, B;
        cin >> x >> A >> B;
        int koniec = ogon[A];
        if (x == glowa[A]) {
            glowa[A] = ogon[A] = 0;
        } else {
            ogon[A] = poprz[x];
            nast[poprz[x]] = 0;
        }
        if (glowa[B] == 0) {
            glowa[B] = x;
            poprz[x] = 0;
        } else {
            nast[ogon[B]] = x;
            poprz[x] = ogon[B];
        }
        ogon[B] = koniec;
    }
    for (int j = 1; j <= n; j++) {
        if (glowa[j] == 0) continue;
        cout << j << ":";
        for (int w = glowa[j]; w != 0; w = nast[w]) cout << " " << w;
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-wl-szuflady', krok: 8, level: 'srednie',
            title: 'Szuflady z priorytetami',
            short: 'Sto list na wspólnych tablicach nast i poprz, każda w kółku z własnym strażnikiem. Dzięki strażnikom wyjęcie zadania x to dwa przypisania — nie musisz wiedzieć, w której szufladzie leży.',
            tags: ['wiele list na wspólnych tablicach', 'strażnik każdej listy', 'usuwanie bez szukania listy'],
            statement: ['Kierownik trzyma zadania w 100 szufladach: szuflada p zawiera zadania o priorytecie p (od 1 do 100), ułożone w kolejności dodawania. Wykonaj q poleceń:',
                'DODAJ x p — włóż nowe zadanie x na koniec szuflady p; ANULUJ x — wyjmij zadanie x z szuflady, w której leży; ZROB — weź pierwsze zadanie z niepustej szuflady o największym priorytecie, wypisz jego numer i wyjmij je (albo wypisz NIC, jeśli wszystkie szuflady są puste).',
                'Każdy numer zadania pojawia się w poleceniach DODAJ najwyżej raz, a ANULUJ dotyczy tylko zadań, które leżą w szufladzie.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia ZROB jeden wiersz: numer zadania albo NIC.'],
            constraints: ['1 ≤ q ≤ 6000', '1 ≤ x ≤ 100 000', '1 ≤ p ≤ 100', 'Poleceń ZROB jest od 1 do 3000.'],
            examples: [{ input: '9\nDODAJ 10 5\nDODAJ 11 7\nDODAJ 12 5\nZROB\nANULUJ 10\nZROB\nZROB\nDODAJ 13 1\nZROB', note: 'Najpierw zadanie 11 z szuflady 7. Potem 10 zostaje anulowane, więc z szuflady 5 wychodzi 12. Trzecie ZROB nie ma już czego wziąć — NIC. Na koniec 13 z szuflady 1.' }],
            hint: R`const int S = 100000; — strażnik szuflady p to węzeł S + p, na start nast[S + p] = poprz[S + p] = S + p (pusta szuflada = kółko z samego strażnika). DODAJ x p: wstaw x tuż przed strażnikiem, czyli za ostatnim: int s = S + p, ost = poprz[s]; nast[ost] = x; poprz[x] = ost; nast[x] = s; poprz[s] = x;. ANULUJ x: nast[poprz[x]] = nast[x]; poprz[nast[x]] = poprz[x];. ZROB: szukaj od p = 100 w dół pierwszej szuflady, w której nast[S + p] != S + p.`,
            tests: (r) => {
                const gen = (q, ile, w, pMax) => {
                    const lezy = [], poz = new Map();
                    let nowy = 0;
                    const usunZ = (x) => { const i = poz.get(x), o = lezy.pop(); if (o !== x) { lezy[i] = o; poz.set(o, i); } poz.delete(x); };
                    const szuf = Array.from({ length: 101 }, () => []);
                    const out = specjalne(r, q, ile).map((b) => {
                        if (b) { for (let p = 100; p >= 1; p--) if (szuf[p].length) { const x = szuf[p].shift(); usunZ(x); break; } return 'ZROB'; }
                        if (losWaga(r, w) === 1 && lezy.length) { const x = r.pick(lezy); usunZ(x); for (const s of szuf) { const i = s.indexOf(x); if (i >= 0) { s.splice(i, 1); break; } } return `ANULUJ ${x}`; }
                        const x = nowy = Math.min(100000, nowy + r.int(1, 15)), p = r.int(1, pMax);
                        poz.set(x, lezy.length); lezy.push(x); szuf[p].push(x);
                        return `DODAJ ${x} ${p}`;
                    });
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nZROB', '2\nDODAJ 5 1\nZROB', '4\nDODAJ 1 100\nDODAJ 2 100\nANULUJ 1\nZROB', '5\nDODAJ 7 3\nANULUJ 7\nZROB\nDODAJ 8 3\nZROB', gen(20, 6, [3, 1], 5), gen(300, 100, [3, 1], 10),
                    gen(6000, 3000, [3, 1], 100), gen(6000, 2000, [2, 1], 3), gen(6000, 1500, [1, 1], 100), gen(6000, 3000, [1, 0], 100), gen(6000, 1, [5, 1], 50)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 6000) || t.length !== q + 1) return 'dane';
                const lezy = new Set(), byl = new Set(), szuf = Array.from({ length: 101 }, () => []);
                let zrob = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    if (p[0] === 'ZROB' && p.length === 1) { zrob++; for (let k = 100; k >= 1; k--) if (szuf[k].length) { lezy.delete(szuf[k].shift()); break; } continue; }
                    const x = Number(p[1]);
                    if (p[0] === 'DODAJ' && p.length === 3) { const pr = Number(p[2]); if (!calk(x, 1, 100000) || !calk(pr, 1, 100) || byl.has(x)) return 'DODAJ'; byl.add(x); lezy.add(x); szuf[pr].push(x); } else if (p[0] === 'ANULUJ' && p.length === 2) { if (!lezy.has(x)) return 'ANULUJ'; lezy.delete(x); for (const s of szuf) { const i = s.indexOf(x); if (i >= 0) { s.splice(i, 1); break; } } } else return 'polecenie';
                }
                return calk(zrob, 1, 3000) ? null : 'ZROB';
            },
            solve: (inp) => {
                const szuf = Array.from({ length: 101 }, () => []), gdzie = new Map(), out = [];
                for (const w of linie(inp.trim()).slice(1)) {
                    const [c, a, b] = slowaW(w);
                    if (c === 'DODAJ') { szuf[Number(b)].push(a); gdzie.set(a, Number(b)); } else if (c === 'ANULUJ') { const s = szuf[gdzie.get(a)]; s.splice(s.indexOf(a), 1); } else {
                        let x = 'NIC';
                        for (let p = 100; p >= 1; p--) if (szuf[p].length) { x = szuf[p].shift(); break; }
                        out.push(x);
                    }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int S = 100000;
int nast[S + 105], poprz[S + 105];
int main() {
    int q;
    cin >> q;
    for (int p = 1; p <= 100; p++) nast[S + p] = poprz[S + p] = S + p;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "DODAJ") {
            int x, p;
            cin >> x >> p;
            int s = S + p, ost = poprz[s];
            nast[ost] = x;
            poprz[x] = ost;
            nast[x] = s;
            poprz[s] = x;
        } else if (cmd == "ANULUJ") {
            int x;
            cin >> x;
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
        } else {
            int wynik = 0;
            for (int p = 100; p >= 1; p--) {
                int s = S + p;
                if (nast[s] != s) {
                    wynik = nast[s];
                    nast[poprz[wynik]] = nast[wynik];
                    poprz[nast[wynik]] = poprz[wynik];
                    break;
                }
            }
            if (wynik == 0) cout << "NIC\n";
            else cout << wynik << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-wl-wytnij-wklej', krok: 8, level: 'trudne',
            title: 'Wytnij i wklej wagony',
            short: 'Każdy pociąg to kółko z własnym strażnikiem, więc wycięcie kawałka x…y i wklejenie go za wagonem z to sześć przypisań — bez wiedzy, w którym pociągu co stoi, i bez chodzenia po wagonach.',
            tags: ['wycinanie kawałka x…y', 'wklejanie za z', 'strażnik każdego pociągu'],
            statement: ['Na stacji stoi t pociągów i jest n wagonów. Na początku pociąg j składa się z wagonów j, j + t, j + 2t, … (w tej kolejności, licząc od lokomotywy). Wykonaj q poleceń:',
                'ZA x y z — wytnij kawałek pociągu od wagonu x do wagonu y (x stoi przed y w tym samym pociągu albo x = y) i wstaw go, w tej samej kolejności, tuż za wagonem z; POCZATEK x y j — wytnij taki sam kawałek i wstaw go na początek pociągu j (tuż za lokomotywą). Wagon z nie należy do wycinanego kawałka, ale może stać w tym samym pociągu.',
                'Na koniec wypisz dla każdego pociągu od 1 do t jego numer, dwukropek i wagony od lokomotywy.'],
            input_format: ['W pierwszym wierszu liczby n, t i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['t wierszy: numer pociągu, dwukropek i jego wagony (po dwukropku nic, jeśli pociąg jest pusty).'],
            constraints: ['1 ≤ t ≤ 100', 't ≤ n ≤ 4000', '1 ≤ q ≤ 5000'],
            examples: [{ input: '6 2 4\nZA 3 5 4\nPOCZATEK 5 6 1\nZA 2 2 1\nZA 4 4 3', note: 'Na starcie pociąg 1 to 1 3 5, a pociąg 2 to 2 4 6. Kawałek 3 5 trafia za wagon 4: pociąg 1 to samo 1, pociąg 2 to 2 4 3 5 6. Kawałek 5 6 idzie na początek pociągu 1: 5 6 1, a w pociągu 2 zostaje 2 4 3. Wagon 2 staje za 1, a na koniec wagon 4 przechodzi za 3 w tym samym pociągu. Wynik: pociąg 1 to 5 6 1 2, a pociąg 2 to 3 4.' }],
            hint: R`Wagony to węzły 1..n, a strażnik pociągu j to węzeł n + j; każdy pociąg to kółko: za ostatnim wagonem stoi strażnik, a za strażnikiem — pierwszy wagon. Wycięcie x…y: int a = poprz[x], b = nast[y]; nast[a] = b; poprz[b] = a;. Wklejenie za z: int c = nast[z]; nast[z] = x; poprz[x] = z; nast[y] = c; poprz[c] = y;. POCZATEK x y j to wklejenie za strażnikiem n + j.`,
            tests: (r) => {
                const gen = (n, t, q, maxDl, pPocz) => {
                    const poc = Array.from({ length: t + 1 }, () => []);
                    for (let i = 1; i <= n; i++) poc[((i - 1) % t) + 1].push(i);
                    const gdzie = new Int32Array(n + 1);
                    for (let j = 1; j <= t; j++) for (const w of poc[j]) gdzie[w] = j;
                    const out = [];
                    for (let k = 0; k < q; k++) {
                        const x = r.int(1, n), A = gdzie[x], i = poc[A].indexOf(x), jj = Math.min(poc[A].length - 1, i + r.int(0, maxDl));
                        const kaw = poc[A].splice(i, jj - i + 1), y = kaw[kaw.length - 1];
                        const wolne = n - kaw.length;
                        if (r() < pPocz || wolne === 0) {
                            const j = r.int(1, t); poc[j].unshift(...kaw); for (const w of kaw) gdzie[w] = j;
                            out.push(`POCZATEK ${x} ${y} ${j}`);
                        } else {
                            let z; do { z = r.int(1, n); } while (kaw.includes(z));
                            const B = gdzie[z], iz = poc[B].indexOf(z);
                            poc[B].splice(iz + 1, 0, ...kaw); for (const w of kaw) gdzie[w] = B;
                            out.push(`ZA ${x} ${y} ${z}`);
                        }
                    }
                    return `${n} ${t} ${q}\n${out.join('\n')}`;
                };
                return ['1 1 1\nPOCZATEK 1 1 1', '2 2 1\nZA 1 1 2', '3 1 2\nZA 1 2 3\nPOCZATEK 2 2 1', '4 2 2\nPOCZATEK 1 3 2\nZA 2 4 1', gen(8, 3, 10, 2, 0.3), gen(40, 5, 200, 5, 0.2),
                    gen(4000, 100, 5000, 50, 0.1), gen(4000, 1, 5000, 300, 0.1), gen(4000, 7, 5000, 3, 0.4), gen(100, 100, 5000, 2, 0.3), gen(4000, 50, 3000, 1000, 0.2)];
            },
            check: (inp) => {
                const t0 = linie(inp.trim()), [n, t, q] = slowaW(t0[0]).map(Number); if (!calk(t, 1, 100) || !calk(n, t, 4000) || !calk(q, 1, 5000) || t0.length !== q + 1) return 'dane';
                const poc = Array.from({ length: t + 1 }, () => []);
                for (let i = 1; i <= n; i++) poc[((i - 1) % t) + 1].push(i);
                const gdzie = new Int32Array(n + 1);
                for (let j = 1; j <= t; j++) for (const w of poc[j]) gdzie[w] = j;
                for (const w of t0.slice(1)) {
                    const p = slowaW(w), [x, y, z] = p.slice(1).map(Number);
                    if (p.length !== 4 || !calk(x, 1, n) || !calk(y, 1, n)) return 'polecenie';
                    const A = gdzie[x], i = poc[A].indexOf(x), jj = poc[A].indexOf(y);
                    if (gdzie[y] !== A || jj < i) return 'x po y';
                    const kaw = poc[A].slice(i, jj + 1);
                    if (p[0] === 'POCZATEK') { if (!calk(z, 1, t)) return 'pociag'; poc[A].splice(i, jj - i + 1); poc[z].unshift(...kaw); for (const v of kaw) gdzie[v] = z; } else if (p[0] === 'ZA') { if (!calk(z, 1, n) || kaw.includes(z)) return 'z'; poc[A].splice(i, jj - i + 1); const B = gdzie[z]; poc[B].splice(poc[B].indexOf(z) + 1, 0, ...kaw); for (const v of kaw) gdzie[v] = B; } else return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const t0 = linie(inp.trim()), [n, t] = slowaW(t0[0]).map(Number), poc = Array.from({ length: t + 1 }, () => []);
                for (let i = 1; i <= n; i++) poc[((i - 1) % t) + 1].push(i);
                const znajdz = (w) => { for (let j = 1; j <= t; j++) { const i = poc[j].indexOf(w); if (i >= 0) return [j, i]; } return null; };
                for (const w of t0.slice(1)) {
                    const p = slowaW(w), [x, y, z] = p.slice(1).map(Number), [A, i] = znajdz(x), jj = poc[A].indexOf(y), kaw = poc[A].splice(i, jj - i + 1);
                    if (p[0] === 'POCZATEK') poc[z].unshift(...kaw); else { const [B, iz] = znajdz(z); poc[B].splice(iz + 1, 0, ...kaw); }
                }
                return Array.from({ length: t }, (_, j) => `${j + 1}:${poc[j + 1].map((v) => ' ' + v).join('')}`).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[4105], poprz[4105];
int main() {
    int n, t, q;
    cin >> n >> t >> q;
    for (int j = 1; j <= t; j++) nast[n + j] = poprz[n + j] = n + j;
    for (int i = 1; i <= n; i++) {
        int s = n + (i - 1) % t + 1, ost = poprz[s];
        nast[ost] = i;
        poprz[i] = ost;
        nast[i] = s;
        poprz[s] = i;
    }
    for (int k = 0; k < q; k++) {
        string cmd;
        int x, y, z;
        cin >> cmd >> x >> y >> z;
        if (cmd == "POCZATEK") z = n + z;
        int a = poprz[x], b = nast[y];
        nast[a] = b;
        poprz[b] = a;
        int c = nast[z];
        nast[z] = x;
        poprz[x] = z;
        nast[y] = c;
        poprz[c] = y;
    }
    for (int j = 1; j <= t; j++) {
        cout << j << ":";
        for (int w = nast[n + j]; w != n + j; w = nast[w]) cout << " " << w;
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'li-wl-laczenie-druzyn', krok: 8, level: 'trudne',
            title: 'Łączenie drużyn',
            short: 'Przy łączeniu przepinasz listę mniejszej drużyny do większej (splice) i tylko jej członkom zmieniasz numer drużyny. Każdy zmienia numer najwyżej log₂ n razy — razem O(n log n).',
            tags: ['mniejsza do większej', 'splice + przenumerowanie', 'O(n log n) łącznie'],
            statement: ['Na obozie jest n uczestników i na początku k drużyn: uczestnik i należy do drużyny ((i − 1) mod k) + 1. Wykonaj q poleceń:',
                'LACZ x y — drużyna uczestnika x łączy się z drużyną uczestnika y (jeśli to już ta sama drużyna, nic się nie dzieje); CZY x y — wypisz TAK, jeśli x i y są w jednej drużynie, a NIE w przeciwnym razie; ILE x — wypisz, ilu członków ma drużyna uczestnika x.',
                'Uwaga: uczestników może być milion. Jeśli przy każdym łączeniu przenumerujesz całą drużynę x, a ona akurat będzie ogromna, program nie zdąży.'],
            input_format: ['W pierwszym wierszu liczby n, k i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia CZY i ILE jeden wiersz z odpowiedzią.'],
            constraints: ['1 ≤ k ≤ n ≤ 1 000 000', '1 ≤ q ≤ 5000', 'Poleceń CZY i ILE jest razem od 1 do 2000.'],
            examples: [{ input: '6 3 8\nCZY 1 4\nCZY 1 2\nLACZ 4 5\nILE 2\nCZY 1 2\nLACZ 6 6\nLACZ 3 1\nILE 3', note: 'Na starcie drużyny to {1, 4}, {2, 5} i {3, 6}. Po połączeniu drużyn uczestników 4 i 5 powstaje drużyna {1, 2, 4, 5}. LACZ 6 6 nic nie zmienia, a ostatnie łączenie tworzy jedną drużynę ze wszystkich sześciu osób.' }],
            hint: R`vector<list<int>> czl(k + 1); i tablica druz[] — na start druz[i] = (i - 1) % k + 1 i czl[druz[i]].push_back(i). LACZ: int a = druz[x], b = druz[y]; if (a == b) nic; if (czl[a].size() < czl[b].size()) swap(a, b); for (int u : czl[b]) druz[u] = a; czl[a].splice(czl[a].end(), czl[b]);. Numer zmieniasz zawsze mniejszej drużynie — wtedy każdy uczestnik zmienia go najwyżej log₂ n razy.`,
            tests: (r) => {
                const gen = (n, k, q, ile, tryb) => {
                    const ojciec = new Int32Array(k + 1), roz = new Int32Array(k + 1);
                    for (let j = 1; j <= k; j++) { ojciec[j] = j; roz[j] = Math.floor((n - j) / k) + 1; }
                    const find = (x) => { while (ojciec[x] !== x) { ojciec[x] = ojciec[ojciec[x]]; x = ojciec[x]; } return x; };
                    const druz = (u) => find(((u - 1) % k) + 1);
                    let duza = 1;
                    const czlonek = (d) => { const c = Math.floor((n - d) / k) + 1; return d + k * r.int(0, c - 1); }; // uczestnik z początkowej drużyny d
                    const losUcz = () => r.int(1, n);
                    const out = specjalne(r, q, ile).map((b) => {
                        if (b) return r() < 0.5 ? `CZY ${losUcz()} ${r() < 0.5 ? losUcz() : czlonek(duza)}` : `ILE ${r() < 0.5 ? losUcz() : czlonek(duza)}`;
                        let x = losUcz(), y = losUcz();
                        if (tryb === 'duza-pierwsza') x = czlonek(duza); else if (tryb === 'duza-druga') y = czlonek(duza);
                        const a = druz(x), c = druz(y);
                        if (a !== c) { const [g, m] = roz[a] >= roz[c] ? [a, c] : [c, a]; ojciec[m] = g; roz[g] += roz[m]; if (roz[g] > roz[find(duza)]) duza = g; duza = find(duza); }
                        return `LACZ ${x} ${y}`;
                    });
                    return `${n} ${k} ${q}\n${out.join('\n')}`;
                };
                return ['1 1 1\nILE 1', '2 2 3\nCZY 1 2\nLACZ 2 1\nCZY 1 2', '3 1 2\nLACZ 1 3\nILE 2', gen(10, 5, 20, 8, 'los'), gen(100, 30, 200, 60, 'los'), gen(1000000, 5000, 5000, 2000, 'duza-pierwsza'),
                    gen(1000000, 5000, 5000, 2000, 'duza-druga'), gen(1000000, 1000000, 5000, 2000, 'los'), gen(1000000, 2, 5000, 2000, 'los'), gen(300000, 4000, 5000, 1500, 'duza-pierwsza'), gen(1000000, 100, 5000, 1, 'duza-druga')];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, k, q] = slowaW(t[0]).map(Number); if (!calk(k, 1, 1e6) || !calk(n, k, 1e6) || !calk(q, 1, 5000) || t.length !== q + 1) return 'dane';
                let wyp = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), a = Number(p[1]), b = Number(p[2]);
                    if ((p[0] === 'LACZ' || p[0] === 'CZY') && p.length === 3 && calk(a, 1, n) && calk(b, 1, n)) { if (p[0] === 'CZY') wyp++; } else if (p[0] === 'ILE' && p.length === 2 && calk(a, 1, n)) wyp++; else return 'polecenie';
                }
                return calk(wyp, 1, 2000) ? null : 'wypisywanie';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, k] = slowaW(t[0]).map(Number), ojciec = new Int32Array(k + 1), roz = new Int32Array(k + 1), out = [];
                for (let j = 1; j <= k; j++) { ojciec[j] = j; roz[j] = Math.floor((n - j) / k) + 1; }
                const find = (x) => { while (ojciec[x] !== x) { ojciec[x] = ojciec[ojciec[x]]; x = ojciec[x]; } return x; };
                const druz = (u) => find(((u - 1) % k) + 1);
                for (const w of t.slice(1)) {
                    const [c, a, b] = slowaW(w);
                    if (c === 'LACZ') { const x = druz(Number(a)), y = druz(Number(b)); if (x !== y) { ojciec[y] = x; roz[x] += roz[y]; } } else if (c === 'CZY') out.push(druz(Number(a)) === druz(Number(b)) ? 'TAK' : 'NIE'); else out.push(roz[druz(Number(a))]);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 1000005;
int druz[N];
int main() {
    int n, k, q;
    cin >> n >> k >> q;
    vector<list<int>> czl(k + 1);
    for (int i = 1; i <= n; i++) {
        druz[i] = (i - 1) % k + 1;
        czl[druz[i]].push_back(i);
    }
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "LACZ") {
            int x, y;
            cin >> x >> y;
            int a = druz[x], b = druz[y];
            if (a == b) continue;
            if (czl[a].size() < czl[b].size()) swap(a, b);
            for (int u : czl[b]) druz[u] = a;
            czl[a].splice(czl[a].end(), czl[b]);
        } else if (cmd == "CZY") {
            int x, y;
            cin >> x >> y;
            cout << (druz[x] == druz[y] ? "TAK" : "NIE") << "\n";
        } else {
            int x;
            cin >> x;
            cout << czl[druz[x]].size() << "\n";
        }
    }
    return 0;
}`,
        },
    ];
};
