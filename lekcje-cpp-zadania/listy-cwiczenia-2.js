// Listy — ćwiczenia w trakcie lekcji, części 4–6: std::list (push i pop z obu końców, remove, insert przez iterator,
// it = l.erase(it) w pętli, reverse, next(it), sort, merge, unique, splice), iterator jako kursor (edytor tekstu na
// list<char>, Home, End i Delete, ruchy o k znaków, znaki przy kursorze, odtwarzacz w kółko, vector iteratorów, mapa
// iteratorów, pamięć LRU) oraz lista w kółku (wyliczanki, krok (k − 1) % ile, imiona, okrągły stół, zmiana kierunku,
// karteczki w balonach, dwóch liczących naraz, kto ma zacząć).
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { toks } = h;
    const P = require('./listy-pomoc');
    const { calk, Lista, kolko, wyliczanka, lub, mulmod, PRODUKTY, SLOWA, IMIONA } = P;
    const R = String.raw;
    const nums = (inp) => toks(inp).map(Number);
    const linie = (inp) => inp.split('\n');
    const slowaW = (w) => w.trim().split(/\s+/);

    // losowy indeks według wag
    const losWaga = (r, w) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) < 0) return i; return w.length - 1; };
    // dokładnie ile pozycji z q oznaczonych na true (np. polecenia, które coś wypisują)
    const specjalne = (r, q, ile) => { const t = new Array(q).fill(false); for (const i of r.shuffle(Array.from({ length: q }, (_, i) => i)).slice(0, ile)) t[i] = true; return t; };
    const SYL = ['ba', 'be', 'bi', 'bo', 'da', 'de', 'do', 'ka', 'ke', 'ki', 'ko', 'la', 'le', 'li', 'lo', 'ma', 'me', 'mi', 'mo', 'na', 'ne', 'ni', 'no',
        'ra', 're', 'ri', 'ro', 'sa', 'se', 'so', 'ta', 'te', 'to', 'wa', 'we', 'za', 'ze', 'zo'];
    // pula różnych zmyślonych imion z 2–3 sylab (małe litery)
    function pulaNickow(r, ile) {
        const s = new Set();
        while (s.size < ile) s.add(Array.from({ length: r.int(2, 3) }, () => r.pick(SYL)).join(''));
        return [...s];
    }
    const litera = (r) => String.fromCharCode(97 + r.int(0, 25));
    const literyLos = (r, n) => Array.from({ length: n }, () => litera(r)).join('');
    // zbiór z losowaniem w O(1): dodaj, usuń, wylosuj
    class Worek {
        constructor(poj) { this.t = []; this.poz = new Int32Array(poj + 2).fill(-1); }
        ma(x) { return this.poz[x] >= 0; }
        dodaj(x) { this.poz[x] = this.t.length; this.t.push(x); }
        usun(x) { const i = this.poz[x], o = this.t.pop(); if (o !== x) { this.t[i] = o; this.poz[o] = i; } this.poz[x] = -1; }
        los(r) { return r.pick(this.t); }
        get ile() { return this.t.length; }
    }

    // Edytor tekstu jak w lekcji: lista znaków i kursor stojący PRZED elementem kur (L.K = koniec tekstu).
    class Edytor {
        constructor(poj, s = '') {
            this.L = new Lista(poj + s.length + 2);
            this.ch = [];
            this.nowy = 0;
            this.kur = this.L.K;
            for (const c of s) this.pisz(c);
        }
        pisz(c) { const id = ++this.nowy; this.ch[id] = c; this.L.wstawPrzed(this.kur, id); }
        lewo() { const p = this.L.poprz[this.kur]; if (p === 0) return false; this.kur = p; return true; }
        prawo() { if (this.kur === this.L.K) return false; this.kur = this.L.nast[this.kur]; return true; }
        home() { this.kur = this.L.nast[0]; }
        end() { this.kur = this.L.K; }
        backspace() { const p = this.L.poprz[this.kur]; if (p === 0) return false; this.L.usun(p); return true; }
        del() { if (this.kur === this.L.K) return; const nx = this.L.nast[this.kur]; this.L.usun(this.kur); this.kur = nx; }
        przed() { const p = this.L.poprz[this.kur]; return p ? this.ch[p] : '.'; }
        za() { return this.kur !== this.L.K ? this.ch[this.kur] : '.'; }
        tekst(zKursorem = false) {
            const t = [];
            for (let i = this.L.nast[0]; ; i = this.L.nast[i]) {
                if (zKursorem && i === this.kur) t.push('|');
                if (i === this.L.K) break;
                t.push(this.ch[i]);
            }
            return t.join('');
        }
    }
    // zapis klawiszy: litery, < (w lewo), > (w prawo), - (Backspace)
    function klawisze(s) {
        const e = new Edytor(s.length);
        for (const c of s) {
            if (c === '<') e.lewo(); else if (c === '>') e.prawo(); else if (c === '-') e.backspace(); else e.pisz(c);
        }
        return e.tekst();
    }

    // LRU: k miejsc, strony z generatora x₁ = s, xᵢ = (xᵢ₋₁·a + b) mod m, strona = x mod d + 1
    function lru(k, d, q, s, a, b, m) {
        const L = new Lista(d);
        let x = s, pudla = 0, suma = 0;
        for (let i = 0; i < q; i++) {
            if (i > 0) x = (mulmod(x, a, m) + b) % m;
            const p = (x % d) + 1;
            if (L.jest[p]) { L.usun(p); L.wstawZa(0, p); continue; }
            pudla++;
            if (L.ile === k) { const st = L.ostatni(); suma += st; L.usun(st); }
            L.wstawZa(0, p);
        }
        return `${pudla} ${suma}`;
    }

    // ostatni w wyliczance n dzieci, k sylab, start od dziecka 1
    const ostatni = (n, k) => { const o = wyliczanka(n, k); return o[o.length - 1]; };
    const wypnij = (nast, poprz, x) => { nast[poprz[x]] = nast[x]; poprz[nast[x]] = poprz[x]; };
    // wyliczanka, która zmienia kierunek, gdy odpada dziecko z parzystym numerem
    function nawroty(n, k) {
        const { nast, poprz } = kolko(n), out = [];
        let cur = 1, ile = n, wPrawo = true;
        while (ile > 0) {
            for (let s = (k - 1) % ile; s > 0; s--) cur = wPrawo ? nast[cur] : poprz[cur];
            const x = cur;
            out.push(x);
            wypnij(nast, poprz, x);
            ile--;
            if (x % 2 === 0) wPrawo = !wPrawo;
            cur = wPrawo ? nast[x] : poprz[x];
        }
        return out;
    }
    // balony z karteczkami c[1..n]: po pęknięciu x idziesz o |c[x]| w stronę znaku c[x]
    function balony(c) {
        const n = c.length - 1, { nast, poprz } = kolko(n), out = [];
        let x = 1, ile = n;
        for (;;) {
            out.push(x);
            wypnij(nast, poprz, x);
            if (--ile === 0) break;
            const wP = c[x] > 0;
            let cur = wP ? nast[x] : poprz[x];
            for (let s = (Math.abs(c[x]) - 1) % ile; s > 0; s--) cur = wP ? nast[cur] : poprz[cur];
            x = cur;
        }
        return out;
    }
    // dwaj liczący: pierwszy od 1 zgodnie z ruchem wskazówek (k), drugi od n przeciwnie (m); wiersze wyniku
    function dwaj(n, k, m) {
        const { nast, poprz } = kolko(n), wyszedl = new Uint8Array(n + 1), out = [];
        let p = 1, d = n, ile = n;
        while (ile > 0) {
            let a = p, b = d;
            for (let s = (k - 1) % ile; s > 0; s--) a = nast[a];
            for (let s = (m - 1) % ile; s > 0; s--) b = poprz[b];
            out.push(a === b ? `${a}` : `${a} ${b}`);
            wypnij(nast, poprz, a); wyszedl[a] = 1; ile--;
            if (b !== a) { wypnij(nast, poprz, b); wyszedl[b] = 1; ile--; }
            if (!ile) break;
            p = nast[a]; while (wyszedl[p]) p = nast[p];
            d = poprz[b]; while (wyszedl[d]) d = poprz[d];
        }
        return out;
    }

    return [
        // ================================================================ KROK 4 · std::list
        {
            id: 'li-std-z-dwoch-stron', krok: 4, level: 'latwe',
            title: 'Półka z dwóch stron',
            short: 'list<int> ma push_front i push_back, pop_front i pop_back, front() i back() — wszystko w O(1), z obu końców. Przed pop i front sprawdź, czy lista nie jest pusta.',
            tags: ['push_front i push_back', 'pop_front i pop_back', 'empty() przed pop'],
            statement: ['Na półce stoją książki z numerami. Na początku półka jest pusta. Bibliotekarka wykonuje q poleceń:',
                '1 x — postaw książkę numer x na lewym końcu półki; 2 x — postaw książkę x na prawym końcu; 3 — zdejmij książkę z lewego końca; 4 — zdejmij książkę z prawego końca; 5 — powiedz, jakie książki stoją na końcach półki: najpierw na lewym, potem na prawym.',
                'Polecenia 3, 4 i 5 mogą trafić na pustą półkę. Wtedy 3 i 4 nic nie robią, a na polecenie 5 odpowiedz PUSTO. Na koniec wypisz numery wszystkich książek od lewej do prawej albo PUSTO, jeśli półka jest pusta.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia 5 jeden wiersz: dwie liczby albo PUSTO.', 'W ostatnim wierszu numery książek na półce od lewej albo PUSTO.'],
            constraints: ['1 ≤ q ≤ 4000', '1 ≤ x ≤ 999'],
            examples: [{ input: '8\n2 5\n1 3\n2 7\n5\n3\n4\n5\n1 9', note: 'Półka: 5, potem 3 5, potem 3 5 7 — na końcach stoją 3 i 7. Zdejmujemy 3 z lewej i 7 z prawej: zostaje samo 5, które stoi na obu końcach naraz. Na koniec 9 staje z lewej: 9 5.' },
                { input: '4\n5\n3\n2 1\n4', note: 'Półka jest pusta, więc 5 daje PUSTO, a 3 nic nie robi. Potem 1 staje na półce i zaraz zostaje zdjęte — na końcu półka znów jest pusta.' }],
            hint: R`list<int> l;. Polecenia: 1 → l.push_front(x); 2 → l.push_back(x); 3 → if (!l.empty()) l.pop_front(); 4 → if (!l.empty()) l.pop_back(); 5 → if (l.empty()) cout << "PUSTO\n"; else cout << l.front() << " " << l.back() << "\n";. Na koniec for (int x : l) cout << x << " ";. pop_front() na pustej liście to błąd, który może wysypać program — dlatego najpierw empty().`,
            tests: (r) => {
                const gen = (q, w) => `${q}\n${Array.from({ length: q }, () => { const c = losWaga(r, w) + 1; return c <= 2 ? `${c} ${r.int(1, 999)}` : String(c); }).join('\n')}`;
                return ['1\n5', '2\n1 7\n5', '3\n2 4\n3\n5', '5\n4\n3\n1 1\n2 2\n5', gen(12, [2, 2, 1, 1, 2]), gen(60, [2, 2, 2, 2, 2]), gen(4000, [3, 3, 1, 1, 1]),
                    gen(4000, [2, 2, 2, 2, 1]), gen(4000, [1, 1, 1, 1, 2]), gen(500, [0, 3, 2, 0, 1]), gen(500, [1, 0, 0, 1, 1])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]);
                if (!calk(q, 1, 4000) || t.length !== q + 1) return 'dane';
                for (const w of t.slice(1)) { const p = slowaW(w).map(Number); if (!calk(p[0], 1, 5) || (p[0] <= 2 ? p.length !== 2 || !calk(p[1], 1, 999) : p.length !== 1)) return 'polecenie'; }
                return null;
            },
            solve: (inp) => {
                const l = [], out = [];
                for (const w of linie(inp.trim()).slice(1)) {
                    const [c, x] = slowaW(w).map(Number);
                    if (c === 1) l.unshift(x); else if (c === 2) l.push(x); else if (c === 3) l.shift(); else if (c === 4) l.pop();
                    else out.push(l.length ? `${l[0]} ${l[l.length - 1]}` : 'PUSTO');
                }
                out.push(lub(l));
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<int> l;
    for (int i = 0; i < q; i++) {
        int c;
        cin >> c;
        if (c == 1 || c == 2) {
            int x;
            cin >> x;
            if (c == 1) l.push_front(x);
            else l.push_back(x);
        } else if (c == 3) {
            if (!l.empty()) l.pop_front();
        } else if (c == 4) {
            if (!l.empty()) l.pop_back();
        } else {
            if (l.empty()) cout << "PUSTO\n";
            else cout << l.front() << " " << l.back() << "\n";
        }
    }
    if (l.empty()) cout << "PUSTO";
    for (int x : l) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-usun-wartosc', krok: 4, level: 'latwe',
            title: 'Bez tego wykonawcy',
            short: 'l.remove(v) sam przechodzi całą listę i wyrzuca każde v. Ile ich było? Porównaj l.size() przed i po.',
            tags: ['l.remove(v)', 'l.size()', 'for (int x : l)'],
            statement: ['Na playliście jest n piosenek. O każdej wiesz tylko, kto ją śpiewa — numer wykonawcy. Słuchacz q razy prosi: „nie chcę już słyszeć wykonawcy v” — i wtedy z playlisty znikają wszystkie piosenki tego wykonawcy.',
                'Po każdej prośbie wypisz, ile piosenek zniknęło (może się zdarzyć, że żadna). Na koniec wypisz numery wykonawców piosenek, które zostały, w kolejności z playlisty — albo PUSTO, jeśli nie zostało nic.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W drugim wierszu n numerów wykonawców w kolejności z playlisty.', 'W trzecim wierszu q numerów v z kolejnych próśb.'],
            output_format: ['q wierszy, w każdym jedna liczba — ile piosenek zniknęło po danej prośbie.', 'W ostatnim wierszu numery wykonawców piosenek, które zostały, albo PUSTO.'],
            constraints: ['1 ≤ n ≤ 3000', '1 ≤ q ≤ 2000', 'Numery wykonawców są od 1 do 1000.'],
            examples: [{ input: '7 3\n4 2 4 1 2 4 3\n4 5 2', note: 'Prośba 4 usuwa trzy piosenki: zostaje 2 1 2 3. Wykonawcy 5 nie ma na playliście — znika 0 piosenek. Prośba 2 usuwa dwie: zostaje 1 3.' }],
            hint: R`list<int> l; wczytaj przez push_back. Dla każdej prośby: int przed = l.size(); l.remove(v); cout << przed - (int)l.size() << "\n";. Pętli nie trzeba — remove sam przechodzi całą listę i usuwa każde v na miejscu, bez przesuwania reszty.`,
            tests: (r) => {
                const gen = (n, q, maxV, zListy) => { const a = r.arr(n, 1, maxV); const v = Array.from({ length: q }, () => (r() < zListy ? r.pick(a) : r.int(1, maxV))); return `${n} ${q}\n${a.join(' ')}\n${v.join(' ')}`; };
                return ['1 1\n5\n5', '1 1\n5\n6', '3 2\n1 1 1\n2 1', gen(10, 4, 5, 0.7), gen(50, 10, 20, 0.5), gen(3000, 2000, 1000, 0.5), gen(3000, 2000, 10, 0.2),
                    gen(3000, 300, 1000, 0.9), gen(3000, 30, 3, 0.5), gen(2000, 2000, 1000, 0)];
            },
            check: (inp) => { const t = nums(inp), [n, q] = t; if (!calk(n, 1, 3000) || !calk(q, 1, 2000) || t.length !== 2 + n + q) return 'dane'; return t.slice(2).every((x) => calk(x, 1, 1000)) ? null : 'numery'; },
            solve: (inp) => {
                const t = nums(inp), [n] = t;
                let a = t.slice(2, 2 + n);
                const out = [];
                for (const v of t.slice(2 + n)) { const przed = a.length; a = a.filter((x) => x !== v); out.push(przed - a.length); }
                out.push(lub(a));
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, q;
    cin >> n >> q;
    list<int> l;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        l.push_back(x);
    }
    for (int i = 0; i < q; i++) {
        int v;
        cin >> v;
        int przed = l.size();
        l.remove(v);
        cout << przed - (int)l.size() << "\n";
    }
    if (l.empty()) cout << "PUSTO";
    for (int x : l) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-zero-przed-ujemnymi', krok: 4, level: 'latwe',
            title: 'Zero przed każdym minusem',
            short: 'l.insert(it, 0) wstawia zero tuż przed elementem, na który wskazuje it — a it dalej wskazuje ten sam element. Jedna pętla iteratorem przez całą listę.',
            tags: ['list<int>::iterator', 'l.insert(it, x)', 'insert nie psuje it'],
            statement: ['Masz ciąg n liczb całkowitych. Przed każdą liczbą ujemną wstaw zero. Wypisz, ile liczb ma nowy ciąg, a potem cały nowy ciąg.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb całkowitych.'],
            output_format: ['W pierwszym wierszu długość nowego ciągu.', 'W drugim wierszu nowy ciąg.'],
            constraints: ['1 ≤ n ≤ 2000', 'Liczby są od −999 do 999.'],
            examples: [{ input: '6\n3 -1 -4 5 0 -2', note: 'Liczby ujemne to −1, −4 i −2 — przed każdą staje zero. Zero, które było w ciągu od początku, zostaje bez zmian.' }],
            hint: R`for (auto it = l.begin(); it != l.end(); ++it) if (*it < 0) l.insert(it, 0);. Nowe zero ląduje przed *it, a it dalej wskazuje liczbę ujemną — więc ++it przechodzi do następnej liczby z ciągu, a wstawionego zera już nie odwiedzasz. Długość to l.size().`,
            tests: (r) => {
                const gen = (n, p) => `${n}\n${Array.from({ length: n }, () => (r() < p ? -r.int(1, 999) : r.int(0, 999))).join(' ')}`;
                return ['1\n-5', '1\n0', '2\n-1 -1', '3\n7 8 9', gen(10, 0.5), gen(100, 0.3), gen(2000, 0.5), gen(2000, 1), gen(2000, 0), gen(2000, 0.9), gen(1500, 0.1)];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 2000) || t.length !== n + 1) return 'dane'; return t.slice(1).every((x) => calk(x, -999, 999)) ? null : 'liczby'; },
            solve: (inp) => { const t = nums(inp).slice(1), out = []; for (const x of t) { if (x < 0) out.push(0); out.push(x); } return `${out.length}\n${out.join(' ')}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    list<int> l;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        l.push_back(x);
    }
    for (auto it = l.begin(); it != l.end(); ++it)
        if (*it < 0) l.insert(it, 0);
    cout << l.size() << "\n";
    for (int x : l) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-co-drugi', krok: 4, level: 'srednie',
            title: 'Raz, dwa — od lewej i od prawej',
            short: 'Usuwanie w pętli: it = l.erase(it), bo erase zwraca iterator na następny element (a stary it już nie istnieje). Po każdej rundzie l.reverse() i liczysz znowu od początku listy.',
            tags: ['it = l.erase(it)', 'pętla bez ++ przy usuwaniu', 'l.reverse()'],
            statement: ['W szeregu stoi n uczniów z numerami od 1 do n, po kolei od lewej. Pan od WF-u każe odliczać do dwóch, zaczynając od lewego końca: pierwszy uczeń mówi „raz”, drugi „dwa”, trzeci „raz” i tak dalej. Wszyscy, którzy powiedzieli „dwa”, wychodzą z szeregu, a reszta się dosuwa. To jedna runda.',
                'Następna runda zaczyna odliczanie od prawego końca szeregu, kolejna znowu od lewego — i tak na zmianę, dopóki w szeregu nie zostanie jeden uczeń. Wypisz, ile było rund i który uczeń został.'],
            input_format: ['Jedna liczba n.'],
            output_format: ['Dwie liczby: liczba rund i numer ucznia, który został.'],
            constraints: ['1 ≤ n ≤ 1 000 000'],
            examples: [{ input: '9', note: 'Runda 1 (od lewej) usuwa 2, 4, 6 i 8 — zostaje 1 3 5 7 9. Runda 2 liczy od prawej: 9 mówi „raz”, 7 „dwa”, 5 „raz”… — wychodzą 7 i 3, zostaje 1 5 9. Runda 3 usuwa 5, a runda 4 (od prawej) usuwa 1. Zostaje uczeń 9 po 4 rundach.' },
                { input: '1', note: 'Jeden uczeń od razu stoi sam — zero rund.' }],
            hint: R`Runda: bool dwa = false; for (auto it = l.begin(); it != l.end(); ) { if (dwa) it = l.erase(it); else ++it; dwa = !dwa; }. Po erase nie rób ++it — erase już zwrócił następny element. Po rundzie l.reverse(); i następna runda znowu liczy od początku listy, czyli od drugiego końca szeregu. Powtarzaj, dopóki l.size() > 1.`,
            tests: () => ['2', '3', '4', '5', '10', '100', '1000', '65536', '99999', '524289', '1000000', '999999', '777777'],
            check: (inp) => { const t = nums(inp); return t.length === 1 && calk(t[0], 1, 1e6) ? null : 'n'; },
            solve: (inp) => {
                const n = nums(inp)[0];
                let a = Array.from({ length: n }, (_, i) => i + 1), rundy = 0;
                while (a.length > 1) { a = a.filter((_, i) => i % 2 === 0).reverse(); rundy++; }
                return `${rundy} ${a[0]}`;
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
    while (l.size() > 1) {
        bool dwa = false;
        for (auto it = l.begin(); it != l.end(); ) {
            if (dwa) it = l.erase(it);
            else ++it;
            dwa = !dwa;
        }
        l.reverse();
        rundy++;
    }
    cout << rundy << " " << l.front() << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-polowki-parzystych', krok: 4, level: 'srednie',
            title: 'Połówki parzystych',
            short: 'Za liczbą parzystą wstaw jej połowę: l.insert(next(it), *it / 2). Pętla odwiedzi też nowe liczby — i podzieli dalej te, które wciąż są parzyste.',
            tags: ['wstawianie za: next(it)', 'nowe elementy też odwiedzasz', 'it + 1 się nie skompiluje'],
            statement: ['Masz ciąg n dodatnich liczb całkowitych. Idziesz po nim od lewej do prawej. Gdy trafisz na liczbę parzystą x, wstawiasz zaraz za nią liczbę x / 2 i idziesz dalej — czyli następna odwiedzona liczba to właśnie wstawiona połówka. Liczby nieparzyste po prostu mijasz.',
                'Wypisz, ile liczb ma ciąg na końcu, a w drugim wierszu cały ciąg.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb.'],
            output_format: ['W pierwszym wierszu długość ciągu na końcu.', 'W drugim wierszu cały ciąg.'],
            constraints: ['1 ≤ n ≤ 200', 'Liczby są od 1 do 100 000.'],
            examples: [{ input: '3\n12 5 8', note: 'Za 12 staje 6, za 6 staje 3, a 3 jest nieparzyste. Potem 5 — nic. Za 8 staje 4, za 4 — 2, za 2 — 1. Razem 8 liczb: 12 6 3 5 8 4 2 1.' }],
            hint: R`for (auto it = l.begin(); it != l.end(); ++it) if (*it % 2 == 0) l.insert(next(it), *it / 2);. next(it) to iterator na element za it, a insert wstawia przed nim — czyli zaraz za *it. Iterator listy nie umie skakać o liczbę: l.insert(it + 1, …) się nie skompiluje, a next(it) i prev(it) tak.`,
            tests: (r) => {
                const gen = (n, typ) => `${n}\n${Array.from({ length: n }, () => (typ === 'pot' ? (2 * r.int(0, 1) + 1) * 2 ** r.int(0, 15) : r.int(1, 100000))).join(' ')}`;
                return ['1\n1', '1\n2', '1\n65536', '2\n7 6', gen(10, 'los'), gen(30, 'pot'), gen(200, 'los'), gen(200, 'pot'), `200\n${Array(200).fill(65536).join(' ')}`, `200\n${Array(200).fill(99999).join(' ')}`, gen(150, 'pot')];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 200) || t.length !== n + 1) return 'dane'; return t.slice(1).every((x) => calk(x, 1, 100000)) ? null : 'liczby'; },
            solve: (inp) => { const out = []; for (let x of nums(inp).slice(1)) { out.push(x); while (x % 2 === 0) { x /= 2; out.push(x); } } return `${out.length}\n${out.join(' ')}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    list<int> l;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        l.push_back(x);
    }
    for (auto it = l.begin(); it != l.end(); ++it)
        if (*it % 2 == 0) l.insert(next(it), *it / 2);
    cout << l.size() << "\n";
    for (int x : l) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-sortuj-i-scal', krok: 4, level: 'srednie',
            title: 'Dwie listy obecności',
            short: 'l.sort() sortuje listę (sort(l.begin(), l.end()) się nie skompiluje), a.merge(b) scala dwie posortowane listy w jedną, a l.unique() usuwa powtórzenia stojące obok siebie.',
            tags: ['l.sort()', 'a.merge(b)', 'l.unique()'],
            statement: ['Dwie nauczycielki spisały numery uczniów, którzy przyszli na wycieczkę: pierwsza spisała n numerów, druga m numerów — każda w swojej kolejności. Niektóre numery się powtarzają: ktoś został zapisany dwa razy albo przez obie nauczycielki.',
                'Wypisz, ilu różnych uczniów przyszło na wycieczkę, a w drugim wierszu ich numery rosnąco.'],
            input_format: ['W pierwszym wierszu liczby n i m.', 'W drugim wierszu n numerów z pierwszej listy.', 'W trzecim wierszu m numerów z drugiej listy.'],
            output_format: ['W pierwszym wierszu liczba różnych uczniów.', 'W drugim wierszu ich numery rosnąco.'],
            constraints: ['1 ≤ n, m ≤ 5000', 'Numery uczniów są od 1 do 3000.'],
            examples: [{ input: '5 4\n7 3 9 3 1\n9 2 7 8', note: 'Po posortowaniu: 1 3 3 7 9 oraz 2 7 8 9. Po scaleniu: 1 2 3 3 7 7 8 9 9. Po usunięciu powtórzeń stojących obok siebie zostaje 6 numerów: 1 2 3 7 8 9.' }],
            hint: R`list<int> a, b; … a.sort(); b.sort(); a.merge(b); a.unique();. Po merge lista b jest pusta — jej elementy przeszły do a, każdy od razu na swoje miejsce. unique usuwa tylko powtórzenia stojące obok siebie, dlatego najpierw sortujesz. Wynik to a.size() i pętla po a.`,
            tests: (r) => {
                const gen = (n, m, maxV) => `${n} ${m}\n${r.arr(n, 1, maxV).join(' ')}\n${r.arr(m, 1, maxV).join(' ')}`;
                return ['1 1\n5\n5', '1 1\n3000\n1', '2 3\n2 2\n2 2 2', gen(10, 10, 15), gen(100, 50, 3000), gen(5000, 5000, 3000), gen(5000, 1, 3000), gen(1, 5000, 3000), gen(5000, 5000, 20), gen(3000, 2000, 3000)];
            },
            check: (inp) => { const t = nums(inp), [n, m] = t; if (!calk(n, 1, 5000) || !calk(m, 1, 5000) || t.length !== 2 + n + m) return 'dane'; return t.slice(2).every((x) => calk(x, 1, 3000)) ? null : 'numery'; },
            solve: (inp) => { const t = nums(inp); const u = [...new Set(t.slice(2))].sort((a, b) => a - b); return `${u.length}\n${u.join(' ')}`; },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, m;
    cin >> n >> m;
    list<int> a, b;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        a.push_back(x);
    }
    for (int i = 0; i < m; i++) {
        int x;
        cin >> x;
        b.push_back(x);
    }
    a.sort();
    b.sort();
    a.merge(b);
    a.unique();
    cout << a.size() << "\n";
    for (int x : a) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-przeloz-karty', krok: 4, level: 'srednie',
            title: 'Przekładanie kart',
            short: 'splice przenosi kawałek listy w inne miejsce bez kopiowania: l.splice(l.begin(), l, od, po). Iteratory od i po znajdziesz przez next(it, k).',
            tags: ['l.splice', 'next(it, k)', 'kawałek [od, po)'],
            statement: ['Talia ma n kart z numerami od 1 do n, ułożonych od góry po kolei. Krupier q razy przekłada karty: bierze kawałek talii od a-tej do b-tej karty licząc od góry (obie włącznie) i kładzie go na wierzch, nie zmieniając kolejności kart w tym kawałku.',
                'Wypisz numery kart od góry po wszystkich przełożeniach.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy liczby a i b.'],
            output_format: ['Jeden wiersz: numery kart od góry.'],
            constraints: ['1 ≤ n ≤ 2000', '1 ≤ q ≤ 2000', '1 ≤ a ≤ b ≤ n'],
            examples: [{ input: '6 2\n3 4\n2 6', note: 'Z talii 1 2 3 4 5 6 kawałek 3 4 idzie na wierzch: 3 4 1 2 5 6. Teraz karty od drugiej do szóstej to 4 1 2 5 6 — idą na wierzch: 4 1 2 5 6 3.' }],
            hint: R`auto od = next(l.begin(), a - 1); auto po = next(od, b - a + 1); l.splice(l.begin(), l, od, po);. Kawałek to [od, po): od włącznie, po już nie. Gdy a = 1, kawałek już leży na wierzchu — pomiń to przełożenie (splice nie pozwala wstawić kawałka w środek jego samego). splice niczego nie kopiuje, tylko przepina wskaźniki.`,
            tests: (r) => {
                const gen = (n, q, maxDl) => `${n} ${q}\n${Array.from({ length: q }, () => { const a = r.int(1, n), b = Math.min(n, a + r.int(0, maxDl)); return `${a} ${b}`; }).join('\n')}`;
                return ['1 1\n1 1', '2 1\n2 2', '3 2\n1 3\n2 3', '5 3\n1 2\n5 5\n2 4', gen(10, 5, 4), gen(50, 30, 10), gen(2000, 2000, 2000), gen(2000, 2000, 5), gen(2000, 2000, 300), gen(1000, 1500, 0)];
            },
            check: (inp) => {
                const t = nums(inp), [n, q] = t; if (!calk(n, 1, 2000) || !calk(q, 1, 2000) || t.length !== 2 + 2 * q) return 'dane';
                for (let i = 0; i < q; i++) { const a = t[2 + 2 * i], b = t[3 + 2 * i]; if (!calk(a, 1, n) || !calk(b, a, n)) return 'a b'; }
                return null;
            },
            solve: (inp) => {
                const t = nums(inp), [n, q] = t;
                let d = Array.from({ length: n }, (_, i) => i + 1);
                for (let i = 0; i < q; i++) { const a = t[2 + 2 * i], b = t[3 + 2 * i]; d = [...d.slice(a - 1, b), ...d.slice(0, a - 1), ...d.slice(b)]; }
                return d.join(' ');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, q;
    cin >> n >> q;
    list<int> l;
    for (int i = 1; i <= n; i++) l.push_back(i);
    for (int i = 0; i < q; i++) {
        int a, b;
        cin >> a >> b;
        if (a == 1) continue;
        auto od = next(l.begin(), a - 1);
        auto po = next(od, b - a + 1);
        l.splice(l.begin(), l, od, po);
    }
    for (int x : l) cout << x << " ";
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-std-lista-zakupow', krok: 4, level: 'trudne',
            title: 'Lista zakupów',
            short: 'Siedem poleceń, każde to jedna metoda albo find i insert: push_back, push_front, insert przed znalezionym, remove, sort, unique, reverse.',
            tags: ['list<string>', 'find + insert', 'sort, unique, reverse'],
            statement: ['Mama dyktuje listę zakupów, a ty ją zapisujesz i poprawiasz. Na początku lista jest pusta. Polecenia:',
                'DODAJ s — dopisz produkt s na koniec listy; PIERWSZY s — dopisz s na początek; PRZED s t — wstaw s tuż przed pierwszym (licząc od początku) produktem t, a jeśli t nie ma na liście — na koniec; SKRESL s — skreśl wszystkie produkty s; SORTUJ — ułóż listę alfabetycznie; BEZ_POWTOREK — z każdej grupy takich samych produktów stojących obok siebie zostaw jeden; ODWROC — odwróć kolejność listy.',
                'Na koniec wypisz listę od początku, każdy produkt w osobnym wierszu, albo PUSTO, jeśli lista jest pusta.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Produkty z listy, każdy w osobnym wierszu, albo jeden wiersz PUSTO.'],
            constraints: ['1 ≤ q ≤ 2000', 'Nazwy produktów składają się z 1–12 małych liter.'],
            examples: [{ input: '9\nDODAJ mleko\nDODAJ chleb\nPIERWSZY jajka\nPRZED maslo chleb\nDODAJ mleko\nSORTUJ\nBEZ_POWTOREK\nSKRESL jajka\nODWROC',
                note: 'Lista rośnie tak: mleko; mleko chleb; jajka mleko chleb; jajka mleko maslo chleb; jajka mleko maslo chleb mleko. Po sortowaniu: chleb jajka maslo mleko mleko, po BEZ_POWTOREK znika drugie mleko, potem znikają jajka, a odwrócenie daje mleko maslo chleb.' }],
            hint: R`list<string> l;. PRZED: auto it = find(l.begin(), l.end(), t); l.insert(it, s); — jeśli t nie ma, find zwraca l.end(), a wstawienie przed end() to dopisanie na koniec. Reszta to gotowe metody: l.remove(s), l.sort(), l.unique(), l.reverse(). Polecenie wczytuj jako string cmd; cin >> cmd; i dopiero potem jego argumenty.`,
            tests: (r) => {
                const gen = (q, w, pula) => {
                    const prod = PRODUKTY.slice(0, pula), out = [], lista = [];
                    for (let i = 0; i < q; i++) {
                        const c = losWaga(r, w), s = r.pick(prod);
                        if (c === 0) { out.push(`DODAJ ${s}`); lista.push(s); } else if (c === 1) { out.push(`PIERWSZY ${s}`); lista.unshift(s); }
                        else if (c === 2) { const t = r() < 0.8 && lista.length ? r.pick(lista) : r.pick(prod); out.push(`PRZED ${s} ${t}`); lista.push(s); }
                        else if (c === 3) out.push(`SKRESL ${r() < 0.8 && lista.length ? r.pick(lista) : s}`);
                        else out.push(['SORTUJ', 'BEZ_POWTOREK', 'ODWROC'][c - 4]);
                    }
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nDODAJ chleb', '2\nDODAJ ser\nSKRESL ser', '3\nPRZED ser chleb\nPRZED mleko ser\nODWROC', '4\nDODAJ a\nDODAJ a\nPIERWSZY a\nBEZ_POWTOREK',
                    gen(15, [3, 2, 2, 1, 1, 1, 1], 6), gen(100, [3, 2, 3, 1, 1, 1, 1], 12), gen(2000, [4, 3, 4, 1, 0.2, 0.2, 0.3], 35), gen(2000, [3, 3, 3, 2, 0.5, 0.5, 0.5], 8),
                    gen(2000, [2, 1, 2, 3, 0.3, 0.3, 0.3], 35), gen(1500, [5, 1, 1, 0, 0.05, 0.3, 0.05], 3), gen(2000, [4, 3, 4, 0.5, 0.3, 0, 0.3], 35)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 2000) || t.length !== q + 1) return 'dane';
                const nazwa = (s) => /^[a-z]{1,12}$/.test(s);
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    const ok = ['DODAJ', 'PIERWSZY', 'SKRESL'].includes(p[0]) ? p.length === 2 && nazwa(p[1])
                        : p[0] === 'PRZED' ? p.length === 3 && nazwa(p[1]) && nazwa(p[2]) : ['SORTUJ', 'BEZ_POWTOREK', 'ODWROC'].includes(p[0]) && p.length === 1;
                    if (!ok) return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                let l = [];
                for (const w of linie(inp.trim()).slice(1)) {
                    const [c, s, t] = slowaW(w);
                    if (c === 'DODAJ') l.push(s); else if (c === 'PIERWSZY') l.unshift(s);
                    else if (c === 'PRZED') { const i = l.indexOf(t); if (i < 0) l.push(s); else l.splice(i, 0, s); }
                    else if (c === 'SKRESL') l = l.filter((x) => x !== s);
                    else if (c === 'SORTUJ') l.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
                    else if (c === 'BEZ_POWTOREK') l = l.filter((x, i) => i === 0 || x !== l[i - 1]);
                    else l.reverse();
                }
                return l.length ? l.join('\n') : 'PUSTO';
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<string> l;
    for (int i = 0; i < q; i++) {
        string cmd, s, t;
        cin >> cmd;
        if (cmd == "DODAJ") {
            cin >> s;
            l.push_back(s);
        } else if (cmd == "PIERWSZY") {
            cin >> s;
            l.push_front(s);
        } else if (cmd == "PRZED") {
            cin >> s >> t;
            auto it = find(l.begin(), l.end(), t);
            l.insert(it, s);
        } else if (cmd == "SKRESL") {
            cin >> s;
            l.remove(s);
        } else if (cmd == "SORTUJ") {
            l.sort();
        } else if (cmd == "BEZ_POWTOREK") {
            l.unique();
        } else {
            l.reverse();
        }
    }
    if (l.empty()) cout << "PUSTO\n";
    for (const string& s : l) cout << s << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 5 · iterator jako kursor
        {
            id: 'li-edytor-strzalki', krok: 5, level: 'latwe',
            title: 'Zapis klawiszy',
            short: 'Tekst w list<char>, kursor to iterator. Litera: t.insert(kursor, c). Strzałki: kursor-- i kursor++ (jeśli się da). Backspace: t.erase(prev(kursor)).',
            tags: ['list<char>', 'iterator jako kursor', 'insert i erase przy kursorze'],
            statement: ['Program zapisał wszystkie klawisze, które naciskał użytkownik, pisząc w pustym polu tekstowym. Zapis to napis z małych liter i trzech znaków specjalnych: < oznacza strzałkę w lewo, > — strzałkę w prawo, a - — klawisz Backspace, który kasuje znak stojący przed kursorem.',
                'Litera pojawia się w miejscu kursora, a kursor przesuwa się za nią. Strzałka, która nie ma dokąd przesunąć kursora (bo stoi on już na początku albo na końcu tekstu), nic nie robi; Backspace na początku tekstu też nic nie robi. Odtwórz tekst, który był w polu na końcu.'],
            input_format: ['Jeden wiersz: zapis klawiszy.'],
            output_format: ['Jeden wiersz: tekst z pola na końcu.'],
            constraints: ['Zapis ma od 1 do 100 000 znaków.', 'Na końcu w polu jest od 1 do 25 000 znaków.'],
            examples: [{ input: 'ab<<c>>d-x<e', note: 'Po ab kursor stoi na końcu, dwie strzałki w lewo przenoszą go na początek i c ląduje przed ab: cab. Dwie strzałki w prawo — znowu koniec, d i Backspace się znoszą, potem x, strzałka w lewo i e wpada przed x: cabex.' }],
            hint: R`list<char> t; auto kursor = t.end();. Kursor stoi przed elementem, na który wskazuje (end() to sam koniec tekstu). Litera: t.insert(kursor, c); — kursor dalej wskazuje ten sam znak, więc stoi już za nową literą. <: if (kursor != t.begin()) kursor--; >: if (kursor != t.end()) kursor++; -: if (kursor != t.begin()) t.erase(prev(kursor));.`,
            tests: (r) => {
                const gen = (len, w) => {
                    let s = Array.from({ length: len }, () => { const c = losWaga(r, w); return c === 0 ? litera(r) : '<>-'[c - 1]; }).join('');
                    if (!klawisze(s).length) s += 'z';
                    return s;
                };
                return ['a', 'ab<c', 'abc<<<-', '<<>>a', 'ab--c', 'kot<<-x', 'a<b<c<d', '---abc', gen(20, [3, 1, 1, 1]), gen(300, [3, 2, 1, 1]), gen(100000, [4, 2, 2, 3]),
                    gen(100000, [3, 1, 3, 2]), gen(25000, [1, 0, 0, 0]), gen(60000, [2, 3, 1, 1])];
            },
            check: (inp) => { const s = inp.trim(); if (!/^[a-z<>-]{1,100000}$/.test(s)) return 'znaki'; const w = klawisze(s).length; return w >= 1 && w <= 25000 ? null : 'dlugosc tekstu'; },
            solve: (inp) => klawisze(inp.trim()),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    cin >> s;
    list<char> t;
    auto kursor = t.end();
    for (char c : s) {
        if (c == '<') {
            if (kursor != t.begin()) kursor--;
        } else if (c == '>') {
            if (kursor != t.end()) kursor++;
        } else if (c == '-') {
            if (kursor != t.begin()) t.erase(prev(kursor));
        } else {
            t.insert(kursor, c);
        }
    }
    for (char c : t) cout << c;
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-edytor-home-end-delete', krok: 5, level: 'latwe',
            title: 'Edytor z Home i End',
            short: 'Do strzałek i Backspace dochodzą Home (kursor = t.begin()), End (kursor = t.end()) i Delete, który kasuje znak za kursorem: kursor = t.erase(kursor).',
            tags: ['kursor = t.begin() / t.end()', 'Delete: kursor = t.erase(kursor)', 'polecenia w wierszach'],
            statement: ['W edytorze jest tekst s, a kursor stoi na jego końcu. Wykonaj q poleceń:',
                'PISZ c — wpisz znak c w miejscu kursora; LEWO i PRAWO — przesuń kursor o jeden znak (jeśli się da); HOME — przesuń kursor na początek tekstu; END — na koniec; BACKSPACE — skasuj znak przed kursorem (jeśli jest); DELETE — skasuj znak za kursorem (jeśli jest).',
                'Wypisz tekst na końcu albo PUSTO, jeśli edytor jest pusty.'],
            input_format: ['W pierwszym wierszu tekst s.', 'W drugim wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Jeden wiersz: tekst na końcu albo PUSTO.'],
            constraints: ['s ma od 1 do 15 000 małych liter.', '1 ≤ q ≤ 10 000', 'W poleceniu PISZ znak c to mała litera.'],
            examples: [{ input: 'mama\n9\nHOME\nDELETE\nPISZ l\nEND\nLEWO\nBACKSPACE\nPISZ w\nPRAWO\nPRAWO', note: 'HOME i DELETE kasują pierwsze m: ama. Litera l staje na początku: lama. END, krok w lewo i BACKSPACE kasują m: la|a, a potem w: law|a. Pierwsze PRAWO dochodzi do końca, drugie nic nie robi. Wynik: lawa.' }],
            hint: R`list<char> t(s.begin(), s.end()); auto kursor = t.end();. HOME: kursor = t.begin(); END: kursor = t.end(); DELETE: if (kursor != t.end()) kursor = t.erase(kursor); — erase zwraca iterator na znak za skasowanym, czyli tam, gdzie kursor ma zostać. Polecenie wczytuj: string cmd; cin >> cmd; if (cmd == "PISZ") { char c; cin >> c; … }.`,
            tests: (r) => {
                const KOM = ['PISZ', 'LEWO', 'PRAWO', 'HOME', 'END', 'BACKSPACE', 'DELETE'];
                const gen = (len, q, w) => `${literyLos(r, len)}\n${q}\n${Array.from({ length: q }, () => { const c = losWaga(r, w); return c === 0 ? `PISZ ${litera(r)}` : KOM[c]; }).join('\n')}`;
                return ['a\n1\nDELETE', 'a\n1\nBACKSPACE', 'ab\n3\nHOME\nDELETE\nDELETE', 'xyz\n4\nHOME\nBACKSPACE\nLEWO\nPISZ q', gen(5, 12, [3, 2, 2, 1, 1, 2, 2]), gen(50, 100, [3, 2, 2, 1, 1, 2, 2]),
                    gen(15000, 10000, [3, 3, 3, 0.2, 0.2, 2, 2]), gen(15000, 10000, [1, 1, 1, 0.5, 0.5, 3, 3]), gen(1, 10000, [4, 1, 1, 0.3, 0.3, 1, 1]), gen(15000, 10000, [0, 0, 0, 1, 0, 0, 3]), gen(10, 10000, [1, 1, 1, 1, 1, 2, 2])];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length < 3) return 'dane';
                const q = Number(t[1]); if (!/^[a-z]{1,15000}$/.test(t[0].trim()) || !calk(q, 1, 10000) || t.length !== q + 2) return 'dane';
                for (const w of t.slice(2)) { const p = slowaW(w); if (p[0] === 'PISZ' ? !(p.length === 2 && /^[a-z]$/.test(p[1])) : !(p.length === 1 && ['LEWO', 'PRAWO', 'HOME', 'END', 'BACKSPACE', 'DELETE'].includes(p[0]))) return 'polecenie'; }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), e = new Edytor(Number(t[1]), t[0].trim());
                for (const w of t.slice(2)) {
                    const [c, x] = slowaW(w);
                    if (c === 'PISZ') e.pisz(x); else if (c === 'LEWO') e.lewo(); else if (c === 'PRAWO') e.prawo(); else if (c === 'HOME') e.home(); else if (c === 'END') e.end(); else if (c === 'BACKSPACE') e.backspace(); else e.del();
                }
                return e.tekst() || 'PUSTO';
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    int q;
    cin >> s >> q;
    list<char> t(s.begin(), s.end());
    auto kursor = t.end();
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "PISZ") {
            char c;
            cin >> c;
            t.insert(kursor, c);
        } else if (cmd == "LEWO") {
            if (kursor != t.begin()) kursor--;
        } else if (cmd == "PRAWO") {
            if (kursor != t.end()) kursor++;
        } else if (cmd == "HOME") {
            kursor = t.begin();
        } else if (cmd == "END") {
            kursor = t.end();
        } else if (cmd == "BACKSPACE") {
            if (kursor != t.begin()) t.erase(prev(kursor));
        } else {
            if (kursor != t.end()) kursor = t.erase(kursor);
        }
    }
    if (t.empty()) cout << "PUSTO";
    for (char c : t) cout << c;
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-tekst-z-kursorem', krok: 5, level: 'srednie',
            title: 'Gdzie jest kursor?',
            short: 'Ruch o k znaków zatrzymuje się na brzegu tekstu — a k bywa miliardem, więc pętla musi skończyć się na brzegu, a nie po k krokach. Na koniec wypisz tekst z kreską | w miejscu kursora.',
            tags: ['ruch o k z zatrzymaniem na brzegu', 'wpisywanie całego słowa', 'wypisywanie z kursorem'],
            statement: ['Edytor zaczyna z pustym tekstem. Wykonaj q poleceń:',
                'SLOWO s — wpisz słowo s w miejscu kursora (kursor ląduje za ostatnią wpisaną literą); LEWO k — przesuń kursor o k znaków w lewo, ale najwyżej do początku tekstu; PRAWO k — o k znaków w prawo, najwyżej do końca; COFNIJ k — naciśnij Backspace k razy (na początku tekstu Backspace nic nie robi).',
                'Wypisz tekst na końcu, wstawiając znak | w miejscu kursora.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Jeden wiersz: tekst z kreską | w miejscu kursora.'],
            constraints: ['1 ≤ q ≤ 2000', 'Słowa składają się z 1–12 małych liter.', '1 ≤ k ≤ 10⁹'],
            examples: [{ input: '6\nSLOWO kara\nLEWO 2\nSLOWO me\nPRAWO 100\nCOFNIJ 1\nLEWO 3', note: 'kara|, potem ka|ra, a po wpisaniu me: kame|ra. PRAWO 100 zatrzymuje się na końcu: kamera|. COFNIJ 1 kasuje a: kamer|, a LEWO 3 daje ka|mer.' }],
            hint: R`for (int j = 0; j < k && kursor != t.begin(); j++) kursor--; — pętla kończy się na brzegu, nawet gdy k to miliard. Tak samo PRAWO (warunek kursor != t.end()) i COFNIJ (t.erase(prev(kursor))). Na koniec: for (auto it = t.begin(); it != t.end(); ++it) { if (it == kursor) cout << '|'; cout << *it; } i jeszcze if (kursor == t.end()) cout << '|';.`,
            tests: (r) => {
                const gen = (q, w, kMax) => `${q}\n${Array.from({ length: q }, () => {
                    const c = losWaga(r, w);
                    if (c === 0) return `SLOWO ${r() < 0.5 ? r.pick(SLOWA) : literyLos(r, r.int(1, 12))}`;
                    return `${['LEWO', 'PRAWO', 'COFNIJ'][c - 1]} ${r() < 0.15 ? r.int(1, 1e9) : r.int(1, kMax)}`;
                }).join('\n')}`;
                return ['1\nSLOWO a', '2\nSLOWO abc\nLEWO 1000000000', '3\nSLOWO ab\nCOFNIJ 5\nSLOWO c', '4\nLEWO 3\nPRAWO 3\nCOFNIJ 1\nSLOWO x', gen(10, [3, 2, 2, 1], 4), gen(100, [3, 2, 2, 1], 10),
                    gen(2000, [4, 2, 2, 1], 30), gen(2000, [3, 3, 3, 1], 1000), gen(2000, [1, 0, 0, 0], 1), gen(2000, [5, 1, 1, 1], 5), gen(2000, [2, 1, 1, 2], 50)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 2000) || t.length !== q + 1) return 'dane';
                for (const w of t.slice(1)) { const p = slowaW(w); if (p.length !== 2 || (p[0] === 'SLOWO' ? !/^[a-z]{1,12}$/.test(p[1]) : !(['LEWO', 'PRAWO', 'COFNIJ'].includes(p[0]) && calk(Number(p[1]), 1, 1e9)))) return 'polecenie'; }
                return null;
            },
            solve: (inp) => {
                const t = linie(inp.trim()), e = new Edytor(12 * Number(t[0]));
                for (const w of t.slice(1)) {
                    const [c, x] = slowaW(w);
                    if (c === 'SLOWO') { for (const ch of x) e.pisz(ch); continue; }
                    const k = Number(x);
                    if (c === 'LEWO') { for (let j = 0; j < k && e.lewo(); j++); } else if (c === 'PRAWO') { for (let j = 0; j < k && e.prawo(); j++); } else { for (let j = 0; j < k && e.backspace(); j++); }
                }
                return e.tekst(true);
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<char> t;
    auto kursor = t.end();
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "SLOWO") {
            string s;
            cin >> s;
            for (char c : s) t.insert(kursor, c);
            continue;
        }
        int k;
        cin >> k;
        if (cmd == "LEWO") {
            for (int j = 0; j < k && kursor != t.begin(); j++) kursor--;
        } else if (cmd == "PRAWO") {
            for (int j = 0; j < k && kursor != t.end(); j++) kursor++;
        } else {
            for (int j = 0; j < k && kursor != t.begin(); j++) t.erase(prev(kursor));
        }
    }
    for (auto it = t.begin(); it != t.end(); ++it) {
        if (it == kursor) cout << '|';
        cout << *it;
    }
    if (kursor == t.end()) cout << '|';
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-znaki-przy-kursorze', krok: 5, level: 'srednie',
            title: 'Co stoi obok kursora?',
            short: 'Znak przed kursorem to *prev(kursor) — o ile kursor != t.begin(). Znak za kursorem to *kursor — o ile kursor != t.end(). Bez tych warunków program czyta śmieci albo się wysypuje.',
            tags: ['*prev(kursor) i *kursor', 'sprawdzanie begin() i end()', 'kursor na starcie: t.begin()'],
            statement: ['W edytorze jest tekst s, a kursor stoi na jego początku. Wykonaj q poleceń: PISZ c, LEWO, PRAWO, BACKSPACE i DELETE działają jak w zadaniu „Edytor z Home i End”, a nowe polecenie OBOK każe wypisać znak stojący tuż przed kursorem i znak stojący tuż za nim.',
                'Jeśli przed kursorem albo za nim nie ma żadnego znaku, wypisz w tym miejscu kropkę.'],
            input_format: ['W pierwszym wierszu tekst s.', 'W drugim wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia OBOK jeden wiersz: dwa znaki oddzielone spacją — najpierw ten przed kursorem, potem ten za nim.'],
            constraints: ['s ma od 1 do 20 000 małych liter.', '1 ≤ q ≤ 10 000', 'Poleceń OBOK jest od 1 do 5000.'],
            examples: [{ input: 'dom\n11\nOBOK\nPRAWO\nPRAWO\nOBOK\nDELETE\nOBOK\nPISZ k\nLEWO\nLEWO\nBACKSPACE\nOBOK', note: 'Na starcie kursor stoi przed d: przed nim nic (kropka), za nim d. Po dwóch krokach w prawo: do|m. DELETE kasuje m, więc za kursorem nic nie ma. Potem dok|, dwa kroki w lewo i BACKSPACE kasuje d: |ok.' }],
            hint: R`list<char> t(s.begin(), s.end()); auto kursor = t.begin();. OBOK: if (kursor == t.begin()) cout << '.'; else cout << *prev(kursor); cout << ' '; if (kursor == t.end()) cout << '.'; else cout << *kursor; cout << "\n";. *t.end() nie istnieje — odczyt z niego to błąd, który może dać śmieci albo wysypać program.`,
            tests: (r) => {
                const KOM = ['PISZ', 'LEWO', 'PRAWO', 'BACKSPACE', 'DELETE'];
                const gen = (len, q, ile, w) => `${literyLos(r, len)}\n${q}\n${specjalne(r, q, ile).map((b) => { if (b) return 'OBOK'; const c = losWaga(r, w); return c === 0 ? `PISZ ${litera(r)}` : KOM[c]; }).join('\n')}`;
                return ['a\n1\nOBOK', 'a\n2\nDELETE\nOBOK', 'ab\n3\nPRAWO\nPRAWO\nOBOK', 'xy\n4\nBACKSPACE\nLEWO\nOBOK\nPISZ z', gen(5, 20, 8, [1, 2, 2, 1, 1]), gen(30, 200, 60, [1, 2, 2, 1, 1]),
                    gen(20000, 10000, 5000, [1, 2, 3, 1, 1]), gen(20000, 10000, 3000, [2, 3, 1, 2, 2]), gen(3, 10000, 5000, [1, 2, 2, 1, 1]), gen(20000, 10000, 1, [1, 1, 1, 1, 1]), gen(100, 10000, 4000, [1, 1, 1, 0.5, 3])];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length < 3) return 'dane';
                const q = Number(t[1]); if (!/^[a-z]{1,20000}$/.test(t[0].trim()) || !calk(q, 1, 10000) || t.length !== q + 2) return 'dane';
                let ob = 0;
                for (const w of t.slice(2)) { const p = slowaW(w); if (p[0] === 'OBOK' && p.length === 1) { ob++; continue; } if (p[0] === 'PISZ' ? !(p.length === 2 && /^[a-z]$/.test(p[1])) : !(p.length === 1 && ['LEWO', 'PRAWO', 'BACKSPACE', 'DELETE'].includes(p[0]))) return 'polecenie'; }
                return calk(ob, 1, 5000) ? null : 'OBOK';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), e = new Edytor(Number(t[1]), t[0].trim()), out = [];
                e.home();
                for (const w of t.slice(2)) {
                    const [c, x] = slowaW(w);
                    if (c === 'PISZ') e.pisz(x); else if (c === 'LEWO') e.lewo(); else if (c === 'PRAWO') e.prawo(); else if (c === 'BACKSPACE') e.backspace(); else if (c === 'DELETE') e.del();
                    else out.push(`${e.przed()} ${e.za()}`);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    int q;
    cin >> s >> q;
    list<char> t(s.begin(), s.end());
    auto kursor = t.begin();
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "PISZ") {
            char c;
            cin >> c;
            t.insert(kursor, c);
        } else if (cmd == "LEWO") {
            if (kursor != t.begin()) kursor--;
        } else if (cmd == "PRAWO") {
            if (kursor != t.end()) kursor++;
        } else if (cmd == "BACKSPACE") {
            if (kursor != t.begin()) t.erase(prev(kursor));
        } else if (cmd == "DELETE") {
            if (kursor != t.end()) kursor = t.erase(kursor);
        } else {
            if (kursor == t.begin()) cout << '.';
            else cout << *prev(kursor);
            cout << ' ';
            if (kursor == t.end()) cout << '.';
            else cout << *kursor;
            cout << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-odtwarzacz', krok: 5, level: 'srednie',
            title: 'Odtwarzacz w kółko',
            short: 'Iterator wskazuje bieżącą piosenkę. Po ostatniej gra znowu pierwsza: gdy ++it da end(), wróć do begin(). Usuwanie: it = l.erase(it), a jeśli trafisz na end() — też begin().',
            tags: ['iterator „bieżąca piosenka”', 'zawijanie przez end()', 'it = l.erase(it)'],
            statement: ['Odtwarzacz ma playlistę n piosenek o numerach od 1 do n, w tej kolejności, i gra piosenkę numer 1. Wykonaj q poleceń:',
                'DALEJ — przejdź do następnej piosenki (po ostatniej jest pierwsza); WSTECZ — przejdź do poprzedniej (przed pierwszą jest ostatnia); USUN — usuń bieżącą piosenkę z playlisty, a grać zaczyna następna (jeśli usunięta była ostatnia — pierwsza); DODAJ x — wstaw piosenkę x zaraz za bieżącą (bieżąca się nie zmienia); CO — wypisz numer bieżącej piosenki.',
                'Gdy playlista jest pusta, DALEJ, WSTECZ i USUN nic nie robią, na CO odpowiedz CISZA, a DODAJ x wstawia piosenkę, która od razu zaczyna grać.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia CO jeden wiersz: numer bieżącej piosenki albo CISZA.'],
            constraints: ['1 ≤ n ≤ 100 000', '1 ≤ q ≤ 12 000', '1 ≤ x ≤ 10⁶ (numery piosenek mogą się powtarzać)', 'Poleceń CO jest od 1 do 3000.'],
            examples: [{ input: '4 10\nWSTECZ\nCO\nUSUN\nCO\nDODAJ 9\nDALEJ\nCO\nUSUN\nWSTECZ\nCO', note: 'Przed piosenką 1 jest ostatnia, czyli 4. Usuwamy 4 — to była ostatnia, więc gra pierwsza: 1. Za 1 wstawiamy 9 i przechodzimy do niej. Usuwamy 9, gra 2, a WSTECZ wraca do 1.' },
                { input: '1 4\nUSUN\nCO\nDODAJ 5\nCO', note: 'Po usunięciu jedynej piosenki playlista jest pusta — CISZA. Dodana piosenka 5 od razu gra.' }],
            hint: R`DALEJ: ++it; if (it == l.end()) it = l.begin();. WSTECZ: if (it == l.begin()) it = l.end(); --it; — cofnięcie z end() daje ostatni element. USUN: it = l.erase(it); if (it == l.end()) it = l.begin();. DODAJ x: l.insert(next(it), x);, a przy pustej liście it = l.insert(l.end(), x);. Przed DALEJ, WSTECZ i USUN sprawdź l.empty().`,
            tests: (r) => {
                const gen = (n, q, ile, w) => `${n} ${q}\n${specjalne(r, q, ile).map((b) => { if (b) return 'CO'; const c = losWaga(r, w); return c === 3 ? `DODAJ ${r.int(1, 1e6)}` : ['DALEJ', 'WSTECZ', 'USUN'][c]; }).join('\n')}`;
                return ['1 1\nCO', '2 3\nWSTECZ\nWSTECZ\nCO', '2 4\nUSUN\nUSUN\nDALEJ\nCO', '3 5\nDODAJ 7\nDALEJ\nDALEJ\nDALEJ\nCO', gen(5, 30, 10, [2, 2, 1, 1]), gen(20, 300, 100, [3, 2, 2, 1]),
                    gen(100000, 12000, 3000, [3, 2, 1, 1]), gen(100000, 12000, 2000, [3, 3, 0, 2]), gen(50, 12000, 3000, [1, 1, 3, 1]), gen(3000, 12000, 3000, [1, 1, 2, 1]), gen(100000, 12000, 1, [5, 5, 1, 1])];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 1, 100000) || !calk(q, 1, 12000) || t.length !== q + 1) return 'dane';
                let co = 0;
                for (const w of t.slice(1)) { const p = slowaW(w); if (p[0] === 'CO' && p.length === 1) { co++; continue; } if (p[0] === 'DODAJ' ? !(p.length === 2 && calk(Number(p[1]), 1, 1e6)) : !(p.length === 1 && ['DALEJ', 'WSTECZ', 'USUN'].includes(p[0]))) return 'polecenie'; }
                return calk(co, 1, 3000) ? null : 'CO';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number);
                const L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)), val = new Int32Array(n + q + 2);
                for (let i = 1; i <= n; i++) val[i] = i;
                let cur = 1, nowy = n;
                const out = [];
                for (const w of t.slice(1)) {
                    const [c, x] = slowaW(w);
                    if (c === 'CO') { out.push(cur ? val[cur] : 'CISZA'); continue; }
                    if (c === 'DODAJ') { val[++nowy] = Number(x); if (cur) L.wstawZa(cur, nowy); else { L.wstawZa(0, nowy); cur = nowy; } continue; }
                    if (!cur) continue;
                    if (c === 'DALEJ') { cur = L.nast[cur]; if (cur === L.K) cur = L.nast[0]; } else if (c === 'WSTECZ') { cur = L.poprz[cur]; if (cur === 0) cur = L.poprz[L.K]; } else { let nx = L.nast[cur]; L.usun(cur); if (nx === L.K) nx = L.nast[0]; cur = nx === L.K ? 0 : nx; }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, q;
    cin >> n >> q;
    list<int> l;
    for (int i = 1; i <= n; i++) l.push_back(i);
    auto it = l.begin();
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "DODAJ") {
            int x;
            cin >> x;
            if (l.empty()) it = l.insert(l.end(), x);
            else l.insert(next(it), x);
        } else if (cmd == "CO") {
            if (l.empty()) cout << "CISZA\n";
            else cout << *it << "\n";
        } else if (l.empty()) {
            continue;
        } else if (cmd == "DALEJ") {
            ++it;
            if (it == l.end()) it = l.begin();
        } else if (cmd == "WSTECZ") {
            if (it == l.begin()) it = l.end();
            --it;
        } else {
            it = l.erase(it);
            if (it == l.end()) it = l.begin();
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-iteratory-w-tablicy', krok: 5, level: 'srednie',
            title: 'Każdy wie, gdzie stoi',
            short: 'Szukanie x na liście trwa O(n). Zapamiętaj iterator każdego elementu w tablicy gdzie[x] — wtedy l.erase(gdzie[x]) i l.insert(next(gdzie[x]), y) działają w O(1).',
            tags: ['vector<list<int>::iterator>', 'erase po zapamiętanym iteratorze', 'insert zwraca iterator'],
            statement: ['W kolejce stoi n osób z numerami od 1 do n, po kolei od początku. Wykonaj q poleceń:',
                'U x — osoba x wychodzi z kolejki; Z x y — nowa osoba y staje zaraz za osobą x; S x — wypisz numery sąsiadów osoby x: tego, kto stoi tuż przed nią, i tego, kto stoi tuż za nią (0, jeśli z tej strony nikogo nie ma).',
                'Polecenia dotyczą tylko osób, które w tej chwili stoją w kolejce. Nowe osoby mają numery większe od n, każda inny, a kto wyszedł, już nie wraca. Kolejka nigdy nie jest pusta. Uwaga: osób może być milion — szukanie x od początku listy przy każdym poleceniu będzie za wolne.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia S jeden wiersz: numer sąsiada przed osobą x i numer sąsiada za nią.'],
            constraints: ['1 ≤ n ≤ 1 000 000', '1 ≤ q ≤ 6000', 'n < y ≤ n + q', 'Poleceń S jest od 1 do 1500.'],
            examples: [{ input: '5 8\nU 3\nS 2\nZ 2 6\nS 6\nU 1\nS 2\nZ 5 7\nS 7', note: 'Po wyjściu 3 kolejka to 1 2 4 5, więc 2 stoi między 1 a 4. Osoba 6 staje za 2: 1 2 6 4 5. Po wyjściu 1 przed osobą 2 nikogo nie ma (0). Osoba 7 staje na samym końcu, za 5.' }],
            hint: R`list<int> l; vector<list<int>::iterator> gdzie(n + q + 1); for (int i = 1; i <= n; i++) gdzie[i] = l.insert(l.end(), i);. U x: l.erase(gdzie[x]); Z x y: gdzie[y] = l.insert(next(gdzie[x]), y); S x: auto it = gdzie[x]; int przed = (it == l.begin() ? 0 : *prev(it)); int za = (next(it) == l.end() ? 0 : *next(it));. Iterator elementu listy zostaje ważny, gdy wstawiasz albo usuwasz inne elementy.`,
            tests: (r) => {
                const gen = (n, q, ile, pU) => {
                    const L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)), W = new Worek(n + q);
                    for (let i = 1; i <= n; i++) W.dodaj(i);
                    const wybierz = () => { const u = r(); return u < 0.1 ? L.pierwszy() : u < 0.2 ? L.ostatni() : W.los(r); };
                    let nowy = n;
                    const out = specjalne(r, q, ile).map((b) => {
                        if (b) return `S ${wybierz()}`;
                        const x = wybierz();
                        if (r() < pU && L.ile > 1) { L.usun(x); W.usun(x); return `U ${x}`; }
                        L.wstawZa(x, ++nowy); W.dodaj(nowy); return `Z ${x} ${nowy}`;
                    });
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['1 1\nS 1', '2 2\nU 1\nS 2', '3 3\nZ 3 4\nU 2\nS 4', '2 3\nZ 1 3\nS 3\nS 1', gen(5, 20, 8, 0.4), gen(30, 200, 80, 0.5), gen(1000000, 6000, 1500, 0.5),
                    gen(1000000, 6000, 1500, 0.1), gen(1000000, 6000, 1000, 0.9), gen(3, 6000, 1500, 0.5), gen(200000, 6000, 1500, 0.6)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 1, 1e6) || !calk(q, 1, 6000) || t.length !== q + 1) return 'dane';
                const L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)), byl = new Uint8Array(n + q + 2);
                let s = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), x = Number(p[1]);
                    if (!calk(x, 1, n + q) || !L.jest[x]) return 'x';
                    if (p[0] === 'U' && p.length === 2) { if (L.ile === 1) return 'pusta'; L.usun(x); } else if (p[0] === 'Z' && p.length === 3) { const y = Number(p[2]); if (!calk(y, n + 1, n + q) || byl[y]) return 'y'; byl[y] = 1; L.wstawZa(x, y); } else if (p[0] === 'S' && p.length === 2) s++; else return 'polecenie';
                }
                return calk(s, 1, 1500) ? null : 'S';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number);
                const L = new Lista(n + q, Array.from({ length: n }, (_, i) => i + 1)), out = [];
                for (const w of t.slice(1)) { const [c, x, y] = slowaW(w), a = Number(x); if (c === 'U') L.usun(a); else if (c === 'Z') L.wstawZa(a, Number(y)); else out.push(`${L.lewy(a)} ${L.prawy(a)}`); }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, q;
    cin >> n >> q;
    list<int> l;
    vector<list<int>::iterator> gdzie(n + q + 1);
    for (int i = 1; i <= n; i++) gdzie[i] = l.insert(l.end(), i);
    for (int i = 0; i < q; i++) {
        char c;
        int x;
        cin >> c >> x;
        if (c == 'U') {
            l.erase(gdzie[x]);
        } else if (c == 'Z') {
            int y;
            cin >> y;
            gdzie[y] = l.insert(next(gdzie[x]), y);
        } else {
            auto it = gdzie[x];
            int przed = (it == l.begin() ? 0 : *prev(it));
            int za = (next(it) == l.end() ? 0 : *next(it));
            cout << przed << " " << za << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-kolejka-z-rezygnacjami', krok: 5, level: 'srednie',
            title: 'Kolejka z rezygnacjami',
            short: 'Imiona zamiast numerów: map<string, list<string>::iterator> pamięta, gdzie stoi każdy. Rezygnacja to erase po iteratorze z mapy, obsłużenie — front() i pop_front().',
            tags: ['map<string, list<string>::iterator>', 'kolejka na list<string>', 'erase z listy i z mapy'],
            statement: ['Do okienka w urzędzie ustawia się kolejka. Wykonaj q poleceń:',
                'PRZYCHODZI s — osoba s staje na końcu kolejki; REZYGNUJE s — osoba s wychodzi z kolejki, nie czekając na swoją kolej; OBSLUZ — urzędnik obsługuje pierwszą osobę z kolejki: wypisz jej imię (a jeśli kolejka jest pusta — NIKT); ILE — wypisz, ile osób stoi w kolejce.',
                'Osoby w kolejce mają różne imiona. Kto wyszedł albo został obsłużony, może później przyjść znowu. REZYGNUJE dotyczy tylko osoby, która stoi w kolejce, a PRZYCHODZI — tylko osoby, której w niej nie ma.'],
            input_format: ['W pierwszym wierszu liczba q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia OBSLUZ i ILE jeden wiersz z odpowiedzią.'],
            constraints: ['1 ≤ q ≤ 5000', 'Imiona składają się z 1–10 małych liter.', 'Poleceń OBSLUZ i ILE jest razem od 1 do 3000.'],
            examples: [{ input: '10\nPRZYCHODZI ola\nPRZYCHODZI jan\nPRZYCHODZI ewa\nREZYGNUJE jan\nILE\nOBSLUZ\nPRZYCHODZI jan\nOBSLUZ\nOBSLUZ\nOBSLUZ', note: 'Po rezygnacji jana w kolejce stoją ola i ewa — 2 osoby. Ola zostaje obsłużona, jan przychodzi znowu i staje za ewą. Potem obsłużeni są ewa i jan, a przy ostatnim OBSLUZ nie ma już nikogo.' }],
            hint: R`list<string> kol; map<string, list<string>::iterator> gdzie;. PRZYCHODZI: gdzie[s] = kol.insert(kol.end(), s); REZYGNUJE: kol.erase(gdzie[s]); gdzie.erase(s); OBSLUZ: if (kol.empty()) cout << "NIKT\n"; else { cout << kol.front() << "\n"; gdzie.erase(kol.front()); kol.pop_front(); } ILE: cout << kol.size() << "\n";.`,
            tests: (r) => {
                const gen = (q, pula, ile, w, pIle) => {
                    const imiona = pulaNickow(r, pula), L = new Lista(pula), W = new Worek(pula), N = new Worek(pula);
                    for (let i = 1; i <= pula; i++) N.dodaj(i);
                    const out = specjalne(r, q, ile).map((b) => {
                        if (b) {
                            if (r() < pIle) return 'ILE';
                            if (L.ile) { const x = L.pierwszy(); L.usun(x); W.usun(x); N.dodaj(x); }
                            return 'OBSLUZ';
                        }
                        if ((losWaga(r, w) === 0 || !W.ile) && N.ile) { const x = N.los(r); N.usun(x); L.wstawZa(L.ostatni(), x); W.dodaj(x); return `PRZYCHODZI ${imiona[x - 1]}`; }
                        const x = W.los(r); W.usun(x); L.usun(x); N.dodaj(x); return `REZYGNUJE ${imiona[x - 1]}`;
                    });
                    return `${q}\n${out.join('\n')}`;
                };
                return ['1\nILE', '1\nOBSLUZ', '3\nPRZYCHODZI ala\nREZYGNUJE ala\nOBSLUZ', '4\nPRZYCHODZI b\nPRZYCHODZI a\nOBSLUZ\nILE', gen(20, 5, 8, [2, 1], 0.3), gen(200, 30, 60, [2, 1], 0.3),
                    gen(5000, 3000, 2500, [3, 1], 0.2), gen(5000, 200, 2000, [1, 1], 0.5), gen(5000, 4000, 1000, [4, 1], 0.1), gen(5000, 10, 3000, [1, 2], 0.3), gen(5000, 4000, 1, [3, 2], 0)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), q = Number(t[0]); if (!calk(q, 1, 5000) || t.length !== q + 1) return 'dane';
                const kol = [], jest = new Set();
                let wyp = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w);
                    if ((p[0] === 'OBSLUZ' || p[0] === 'ILE') && p.length === 1) { wyp++; if (p[0] === 'OBSLUZ' && kol.length) jest.delete(kol.shift()); continue; }
                    if (p.length !== 2 || !/^[a-z]{1,10}$/.test(p[1])) return 'polecenie';
                    if (p[0] === 'PRZYCHODZI') { if (jest.has(p[1])) return 'juz stoi'; jest.add(p[1]); kol.push(p[1]); } else if (p[0] === 'REZYGNUJE') { if (!jest.has(p[1])) return 'nie stoi'; jest.delete(p[1]); kol.splice(kol.indexOf(p[1]), 1); } else return 'polecenie';
                }
                return calk(wyp, 1, 3000) ? null : 'wypisywanie';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), L = new Lista(t.length), gdzie = new Map(), imie = [], out = [];
                let nowy = 0;
                for (const w of t.slice(1)) {
                    const [c, s] = slowaW(w);
                    if (c === 'PRZYCHODZI') { const x = ++nowy; imie[x] = s; gdzie.set(s, x); L.wstawZa(L.ostatni(), x); } else if (c === 'REZYGNUJE') { L.usun(gdzie.get(s)); gdzie.delete(s); } else if (c === 'OBSLUZ') { if (!L.ile) out.push('NIKT'); else { const x = L.pierwszy(); out.push(imie[x]); gdzie.delete(imie[x]); L.usun(x); } } else out.push(String(L.ile));
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int q;
    cin >> q;
    list<string> kol;
    map<string, list<string>::iterator> gdzie;
    for (int i = 0; i < q; i++) {
        string cmd, s;
        cin >> cmd;
        if (cmd == "PRZYCHODZI") {
            cin >> s;
            gdzie[s] = kol.insert(kol.end(), s);
        } else if (cmd == "REZYGNUJE") {
            cin >> s;
            kol.erase(gdzie[s]);
            gdzie.erase(s);
        } else if (cmd == "OBSLUZ") {
            if (kol.empty()) {
                cout << "NIKT\n";
            } else {
                cout << kol.front() << "\n";
                gdzie.erase(kol.front());
                kol.pop_front();
            }
        } else {
            cout << kol.size() << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-pamiec-lru', krok: 5, level: 'trudne',
            title: 'Pamięć podręczna LRU',
            short: 'Lista trzyma strony od najświeżej użytej, tablica — iterator każdej strony. Trafienie: przenieś stronę na początek przez splice. Pudło przy pełnej pamięci: wyrzuć stronę z końca listy.',
            tags: ['LRU: lista + tablica iteratorów', 'l.splice(l.begin(), l, it)', 'generator danych'],
            statement: ['Przeglądarka trzyma w szybkiej pamięci najwyżej k stron. Użytkownik otwiera po kolei q stron. Gdy otwiera stronę, która jest w pamięci — to trafienie, a strona staje się najświeżej użytą. Gdy strony nie ma w pamięci — to pudło: strona trafia do pamięci jako najświeżej użyta, ale jeśli pamięć była już pełna, najpierw wypada z niej strona, której najdawniej nikt nie używał. Tak działa strategia LRU (ang. least recently used).',
                'Numery stron daje generator: x₁ = s, a każde następne xᵢ = (xᵢ₋₁ · a + b) mod m; i-ta otwierana strona ma numer (xᵢ mod d) + 1. Policz pudła i sumę numerów stron, które wypadły z pamięci.',
                'Uwaga na czas: k i q są duże, więc szukanie strony w pamięci od początku przy każdym otwarciu będzie za wolne. Iloczyn xᵢ₋₁ · a licz w long long.'],
            input_format: ['W pierwszym wierszu liczby k, d i q.', 'W drugim wierszu liczby s, a, b i m.'],
            output_format: ['Dwie liczby: liczba pudeł i suma numerów stron, które wypadły z pamięci.'],
            constraints: ['1 ≤ k ≤ 200 000', '1 ≤ d ≤ 1 000 000', '1 ≤ q ≤ 500 000', '1 ≤ m ≤ 10⁹', '0 ≤ s, a, b < m'],
            examples: [{ input: '3 4 10\n0 1 3 10', note: 'Generator daje 0, 3, 6, 9, 2, 5, 8, 1, 4, 7, więc strony to 1 4 3 2 3 2 1 2 1 4. Pudła: 1, 4, 3, potem 2 (wypada 1 — najdawniej użyta). 3 i 2 to trafienia, 1 to pudło (wypada 4), 2 i 1 to trafienia, a 4 to pudło (wypada 3). Razem 6 pudeł, a wypadły strony 1 + 4 + 3 = 8.' }],
            hint: R`list<int> pam; vector<list<int>::iterator> gdzie(d + 1); vector<bool> jest(d + 1, false);. Trafienie: pam.splice(pam.begin(), pam, gdzie[p]); — splice przenosi ten jeden element na początek, a jego iterator zostaje ważny. Pudło: if ((int)pam.size() == k) { int stara = pam.back(); suma += stara; jest[stara] = false; pam.pop_back(); } pam.push_front(p); gdzie[p] = pam.begin(); jest[p] = true;. Suma może przekroczyć int.`,
            tests: (r) => {
                const gen = (k, d, q, m) => `${k} ${d} ${q}\n${r.int(0, m - 1)} ${r.int(1, m - 1)} ${r.int(0, m - 1)} ${m}`;
                return ['1 1 1\n0 0 0 1', '1 2 5\n0 1 1 2', '2 3 9\n0 1 1 3', '5 3 20\n1 2 3 7', gen(3, 6, 30, 97), gen(10, 30, 500, 1009), gen(200000, 250000, 500000, 999999937), gen(200000, 1000000, 500000, 1000000000),
                    gen(1000, 1500, 500000, 999999929), gen(50000, 60000, 500000, 999999893), gen(1, 3, 500000, 999999937), gen(200000, 150000, 500000, 999999937)];
            },
            check: (inp) => { const t = nums(inp); if (t.length !== 7) return 'dane'; const [k, d, q, s, a, b, m] = t; return calk(k, 1, 200000) && calk(d, 1, 1e6) && calk(q, 1, 500000) && calk(m, 1, 1e9) && [s, a, b].every((x) => calk(x, 0, m - 1)) ? null : 'zakresy'; },
            solve: (inp) => { const [k, d, q, s, a, b, m] = nums(inp); return lru(k, d, q, s, a, b, m); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    long long k, d, q, s, a, b, m;
    cin >> k >> d >> q >> s >> a >> b >> m;
    list<int> pam;
    vector<list<int>::iterator> gdzie(d + 1);
    vector<bool> jest(d + 1, false);
    long long x = s, pudla = 0, suma = 0;
    for (int i = 0; i < q; i++) {
        if (i > 0) x = (x * a + b) % m;
        int p = x % d + 1;
        if (jest[p]) {
            pam.splice(pam.begin(), pam, gdzie[p]);
            continue;
        }
        pudla++;
        if ((long long)pam.size() == k) {
            int stara = pam.back();
            suma += stara;
            jest[stara] = false;
            pam.pop_back();
        }
        pam.push_front(p);
        gdzie[p] = pam.begin();
        jest[p] = true;
    }
    cout << pudla << " " << suma << "\n";
    return 0;
}`,
        },
        // ================================================================ KROK 6 · lista w kółku
        {
            id: 'li-kolko-wyliczanka', krok: 6, level: 'latwe',
            title: 'Wyliczanka',
            short: 'Dzieci stoją w kółku: za ostatnim jest pierwsze, więc nast[n] = 1 i poprz[1] = n. Liczysz k dzieci, odliczone odpada (usuwasz je jak z listy), a liczenie zaczyna się od następnego.',
            tags: ['nast[i] = i % n + 1', 'k − 1 kroków po kółku', 'usuwanie z kółka'],
            statement: ['n dzieci stoi w kółku; mają numery od 1 do n zgodnie z ruchem wskazówek zegara. Wyliczanka ma k sylab. Zaczynając od dziecka numer 1, dzieci po kolei mówią sylaby, idąc zgodnie z ruchem wskazówek zegara. Dziecko, na które wypada ostatnia sylaba, odpada z zabawy, a następna wyliczanka zaczyna się od dziecka stojącego zaraz za nim.',
                'Zabawa trwa, dopóki nie odpadną wszystkie dzieci. Wypisz numery dzieci w kolejności odpadania.'],
            input_format: ['Jeden wiersz: liczby n i k.'],
            output_format: ['Jeden wiersz: numery dzieci w kolejności odpadania.'],
            constraints: ['1 ≤ n ≤ 3000', '1 ≤ k ≤ 100'],
            examples: [{ input: '7 3', note: 'Liczą 1, 2, 3 — odpada 3. Od 4: 4, 5, 6 — odpada 6. Od 7: 7, 1, 2 — odpada 2. Potem odpadają 7, 5 i 1, a na końcu 4.' }],
            hint: R`for (int i = 1; i <= n; i++) { nast[i] = i % n + 1; poprz[i % n + 1] = i; } — kółko bez strażników. int cur = 1; i n razy: for (int s = 1; s < k; s++) cur = nast[cur]; wypisz cur, usuń je (nast[poprz[cur]] = nast[cur]; poprz[nast[cur]] = poprz[cur];) i cur = nast[cur];.`,
            tests: () => ['1 1', '1 5', '2 1', '2 2', '5 2', '3 100', '100 7', '3000 100', '3000 1', '2999 2', '64 64', '1000 37'],
            check: (inp) => { const t = nums(inp); return t.length === 2 && calk(t[0], 1, 3000) && calk(t[1], 1, 100) ? null : 'n k'; },
            solve: (inp) => { const [n, k] = nums(inp); return wyliczanka(n, k).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005];
int main() {
    int n, k;
    cin >> n >> k;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    int cur = 1;
    for (int r = 0; r < n; r++) {
        for (int s = 1; s < k; s++) cur = nast[cur];
        cout << cur << " ";
        nast[poprz[cur]] = nast[cur];
        poprz[nast[cur]] = poprz[cur];
        cur = nast[cur];
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-kolko-ostatni', krok: 6, level: 'latwe',
            title: 'Kto zostanie ostatni?',
            short: 'Liczenie do miliarda nie musi trwać miliard kroków: po ile krokach (ile = liczba dzieci w kółku) jesteś z powrotem w tym samym miejscu. Wystarczy (k − 1) % ile kroków.',
            tags: ['(k − 1) % ile', 'ile maleje po każdym odpadnięciu', 'ostatni w wyliczance'],
            statement: ['Ta sama zabawa co w zadaniu „Wyliczanka”, ale wyliczanka jest bardzo długa: ma k sylab, a k może sięgać miliarda. Wypisz numer dziecka, które zostanie w kółku jako ostatnie.'],
            input_format: ['Jeden wiersz: liczby n i k.'],
            output_format: ['Jedna liczba — numer dziecka, które zostanie ostatnie.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ k ≤ 10⁹'],
            examples: [{ input: '7 3', note: 'Kolejność odpadania to 3 6 2 7 5 1 4, więc zostaje dziecko 4.' },
                { input: '5 1000000000', note: 'Przy 5 dzieciach miliard sylab to tyle samo, co (10⁹ − 1) % 5 = 4 kroki: odpada 5. Potem przy 4 dzieciach — 3 kroki (odpada 4), przy 3 — 0 kroków (odpada 1), przy 2 — 1 krok (odpada 3). Zostaje 2.' }],
            hint: R`int ile = n; przed każdym odliczaniem: int kroki = (k - 1) % ile; for (int s = 0; s < kroki; s++) cur = nast[cur];. Po usunięciu ile--. Jedno odliczanie to wtedy mniej niż ile kroków, a cała zabawa — najwyżej n · n kroków.`,
            tests: () => ['1 1', '1 1000000000', '2 1', '2 2', '10 1000000000', '5000 1', '5000 2', '5000 1000000000', '4999 999999999', '4096 3', '3000 123456789', '2 999999999'],
            check: (inp) => { const t = nums(inp); return t.length === 2 && calk(t[0], 1, 5000) && calk(t[1], 1, 1e9) ? null : 'n k'; },
            solve: (inp) => { const [n, k] = nums(inp); return String(ostatni(n, k)); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005], poprz[5005];
int main() {
    int n, k;
    cin >> n >> k;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    int cur = 1, ile = n;
    while (ile > 1) {
        int kroki = (k - 1) % ile;
        for (int s = 0; s < kroki; s++) cur = nast[cur];
        nast[poprz[cur]] = nast[cur];
        poprz[nast[cur]] = poprz[cur];
        cur = nast[cur];
        ile--;
    }
    cout << cur << "\n";
    return 0;
}`,
        },
        {
            id: 'li-kolko-imiona', krok: 6, level: 'latwe',
            title: 'Ene, due, rike, fake',
            short: 'W kółku stoją imiona, a długość wyliczanki to liczba jej słów. list<string> i iterator, który z end() wraca na begin() — tak lista z biblioteki zamienia się w kółko.',
            tags: ['list<string> w kółku', 'zawijanie: end() → begin()', 'it = l.erase(it)'],
            statement: ['Dzieci stoją w kółku w podanej kolejności — za ostatnim stoi pierwsze. Wyliczankę mówi się słowo po słowie, wskazując kolejne dzieci, zaczynając od pierwszego dziecka z listy. Dziecko, na które wypada ostatnie słowo, odpada, a następne wyliczanie zaczyna się od dziecka stojącego zaraz za nim.',
                'Wypisz imiona dzieci w kolejności odpadania, każde w osobnym wierszu.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n imion w kolejności w kółku.', 'W trzecim wierszu liczba słów wyliczanki m.', 'W czwartym wierszu m słów wyliczanki.'],
            output_format: ['n wierszy: imiona w kolejności odpadania.'],
            constraints: ['1 ≤ n ≤ 1000', '1 ≤ m ≤ 30', 'Imiona i słowa składają się z 1–12 liter alfabetu łacińskiego (bez polskich znaków), a imiona są różne.'],
            examples: [{ input: '4\nAla Bartek Celina Darek\n5\nene due rike fake torbe', note: 'Pięć słów od Ali: Ala, Bartek, Celina, Darek, Ala — odpada Ala. Od Bartka: Bartek, Celina, Darek, Bartek, Celina — odpada Celina. Od Darka: Darek, Bartek, Darek, Bartek, Darek — odpada Darek. Zostaje Bartek.' }],
            hint: R`Słowa wyliczanki wystarczy wczytać — liczy się tylko m. list<string> l; auto it = l.begin();. Odliczanie: for (int s = 1; s < m; s++) { ++it; if (it == l.end()) it = l.begin(); }. Potem cout << *it << "\n"; it = l.erase(it); if (it == l.end()) it = l.begin();.`,
            tests: (r) => {
                const imiona = (n) => (n <= IMIONA.length ? r.shuffle([...IMIONA]).slice(0, n) : pulaNickow(r, n).map((s) => s[0].toUpperCase() + s.slice(1)));
                const gen = (n, m) => `${n}\n${imiona(n).join(' ')}\n${m}\n${Array.from({ length: m }, () => r.pick(SLOWA)).join(' ')}`;
                return ['1\nOla\n1\nhop', '2\nAla Ola\n1\nraz', '2\nAla Ola\n2\nraz dwa', '3\nIga Ida Ula\n30\n' + Array(30).fill('ene').join(' '), gen(10, 4), gen(50, 7), gen(1000, 30), gen(1000, 1), gen(999, 2), gen(700, 13)];
            },
            check: (inp) => {
                const t = linie(inp.trim()); if (t.length !== 4) return 'dane';
                const n = Number(t[0]), im = slowaW(t[1]), m = Number(t[2]), sl = slowaW(t[3]);
                if (!calk(n, 1, 1000) || im.length !== n || !calk(m, 1, 30) || sl.length !== m) return 'dane';
                if (![...im, ...sl].every((s) => /^[A-Za-z]{1,12}$/.test(s))) return 'litery';
                return new Set(im).size === n ? null : 'powtorzone imie';
            },
            solve: (inp) => { const t = linie(inp.trim()), im = slowaW(t[1]); return wyliczanka(im.length, Number(t[2])).map((i) => im[i - 1]).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, m;
    cin >> n;
    list<string> l;
    for (int i = 0; i < n; i++) {
        string s;
        cin >> s;
        l.push_back(s);
    }
    cin >> m;
    for (int i = 0; i < m; i++) {
        string w;
        cin >> w;
    }
    auto it = l.begin();
    while (!l.empty()) {
        for (int s = 1; s < m; s++) {
            ++it;
            if (it == l.end()) it = l.begin();
        }
        cout << *it << "\n";
        it = l.erase(it);
        if (it == l.end()) it = l.begin();
    }
    return 0;
}`,
        },
        {
            id: 'li-kolko-dosiadanie', krok: 6, level: 'srednie',
            title: 'Okrągły stół',
            short: 'Kółko na tablicach: nowy gość siada między x a nast[x] — cztery przypisania jak przy wstawianiu. Kto wstaje, znika dwoma przypisaniami. Gdy ktoś siedzi sam, jest swoim sąsiadem z obu stron.',
            tags: ['wstawianie do kółka', 'usuwanie z kółka', 'jedna osoba: nast[x] = x'],
            statement: ['Przy okrągłym stole siedzi n gości o numerach od 1 do n, po kolei zgodnie z ruchem wskazówek zegara. Wykonaj q poleceń:',
                'SIADA x y — nowy gość y siada zaraz za gościem x, czyli między x a gościem, który dotąd siedział za x (zgodnie z ruchem wskazówek zegara); WSTAJE x — gość x wstaje i odchodzi od stołu; OBOK x — wypisz numer gościa siedzącego tuż przed x i numer gościa siedzącego tuż za x (zgodnie z ruchem wskazówek zegara).',
                'Przy stole zawsze siedzi co najmniej jedna osoba. Gość, który siedzi sam, ma siebie samego po obu stronach. Nowi goście mają różne numery większe od n, a kto odszedł, już nie wraca.'],
            input_format: ['W pierwszym wierszu liczby n i q.', 'W każdym z kolejnych q wierszy jedno polecenie.'],
            output_format: ['Dla każdego polecenia OBOK jeden wiersz: numer gościa przed x i numer gościa za x.'],
            constraints: ['1 ≤ n ≤ 100 000', '1 ≤ q ≤ 6000', 'n < y ≤ n + q', 'Poleceń OBOK jest od 1 do 2000.'],
            examples: [{ input: '4 10\nSIADA 4 5\nOBOK 1\nWSTAJE 2\nOBOK 3\nWSTAJE 1\nWSTAJE 4\nWSTAJE 5\nOBOK 3\nSIADA 3 6\nOBOK 6', note: 'Gość 5 siada między 4 a 1, więc przed 1 siedzi teraz 5, a za 1 — gość 2. Po wyjściu 2 gość 3 siedzi między 1 a 4. Gdy zostaje sam gość 3, ma siebie po obu stronach, a gdy dosiada się 6, każdy z nich ma drugiego po obu stronach.' }],
            hint: R`Kółko: nast[i] = i % n + 1; poprz[i % n + 1] = i;. SIADA x y: int z = nast[x]; nast[x] = y; poprz[y] = x; nast[y] = z; poprz[z] = y; — to wstawZa z części 3, tylko bez strażników. Gdy x siedzi sam, z = x i wszystko też się zgadza. WSTAJE x: nast[poprz[x]] = nast[x]; poprz[nast[x]] = poprz[x];. OBOK x: cout << poprz[x] << " " << nast[x];.`,
            tests: (r) => {
                const gen = (n, q, ile, pW) => {
                    const W = new Worek(n + q);
                    for (let i = 1; i <= n; i++) W.dodaj(i);
                    let nowy = n;
                    const out = specjalne(r, q, ile).map((b) => {
                        const x = W.los(r);
                        if (b) return `OBOK ${x}`;
                        if (r() < pW && W.ile > 1) { W.usun(x); return `WSTAJE ${x}`; }
                        W.dodaj(++nowy); return `SIADA ${x} ${nowy}`;
                    });
                    return `${n} ${q}\n${out.join('\n')}`;
                };
                return ['1 1\nOBOK 1', '2 2\nWSTAJE 2\nOBOK 1', '1 3\nSIADA 1 2\nOBOK 1\nOBOK 2', '3 3\nOBOK 1\nOBOK 2\nOBOK 3', gen(5, 20, 8, 0.4), gen(20, 300, 100, 0.5), gen(100000, 6000, 2000, 0.5),
                    gen(100000, 6000, 2000, 0.05), gen(3, 6000, 2000, 0.5), gen(1, 6000, 1500, 0.6), gen(50000, 6000, 1000, 0.9)];
            },
            check: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number); if (!calk(n, 1, 100000) || !calk(q, 1, 6000) || t.length !== q + 1) return 'dane';
                const jest = new Uint8Array(n + q + 2).fill(1, 1, n + 1), byl = new Uint8Array(n + q + 2);
                let ile = n, ob = 0;
                for (const w of t.slice(1)) {
                    const p = slowaW(w), x = Number(p[1]);
                    if (!calk(x, 1, n + q) || !jest[x]) return 'x';
                    if (p[0] === 'SIADA' && p.length === 3) { const y = Number(p[2]); if (!calk(y, n + 1, n + q) || byl[y]) return 'y'; byl[y] = jest[y] = 1; ile++; } else if (p[0] === 'WSTAJE' && p.length === 2) { if (ile === 1) return 'pusty stol'; jest[x] = 0; ile--; } else if (p[0] === 'OBOK' && p.length === 2) ob++; else return 'polecenie';
                }
                return calk(ob, 1, 2000) ? null : 'OBOK';
            },
            solve: (inp) => {
                const t = linie(inp.trim()), [n, q] = slowaW(t[0]).map(Number);
                const nast = new Int32Array(n + q + 2), poprz = new Int32Array(n + q + 2), out = [];
                for (let i = 1; i <= n; i++) { nast[i] = (i % n) + 1; poprz[(i % n) + 1] = i; }
                for (const w of t.slice(1)) {
                    const [c, xs, ys] = slowaW(w), x = Number(xs);
                    if (c === 'SIADA') { const y = Number(ys), z = nast[x]; nast[x] = y; poprz[y] = x; nast[y] = z; poprz[z] = y; } else if (c === 'WSTAJE') wypnij(nast, poprz, x); else out.push(`${poprz[x]} ${nast[x]}`);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const int N = 106005;
int nast[N], poprz[N];
int main() {
    int n, q;
    cin >> n >> q;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    for (int i = 0; i < q; i++) {
        string cmd;
        int x;
        cin >> cmd >> x;
        if (cmd == "SIADA") {
            int y;
            cin >> y;
            int z = nast[x];
            nast[x] = y;
            poprz[y] = x;
            nast[y] = z;
            poprz[z] = y;
        } else if (cmd == "WSTAJE") {
            nast[poprz[x]] = nast[x];
            poprz[nast[x]] = poprz[x];
        } else {
            cout << poprz[x] << " " << nast[x] << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'li-kolko-zmiana-kierunku', krok: 6, level: 'srednie',
            title: 'Wyliczanka z nawrotami',
            short: 'Gdy odpada dziecko z parzystym numerem, wyliczanka zmienia kierunek. W drugą stronę idziesz po poprz — dlatego kółko musi być dwukierunkowe.',
            tags: ['nast i poprz w kółku', 'kierunek w zmiennej bool', 'start następnego liczenia'],
            statement: ['n dzieci stoi w kółku, numery od 1 do n zgodnie z ruchem wskazówek zegara, a wyliczanka ma k sylab. Pierwsze liczenie zaczyna się od dziecka 1 i idzie zgodnie z ruchem wskazówek zegara. Dziecko, na które wypada ostatnia sylaba, odpada.',
                'Jeśli odpadło dziecko z numerem parzystym, kierunek liczenia się zmienia; jeśli z nieparzystym — zostaje taki sam. Następne liczenie zaczyna się od dziecka, które stało tuż obok tego, które odpadło, po stronie nowego kierunku liczenia. Wypisz numery dzieci w kolejności odpadania.'],
            input_format: ['Jeden wiersz: liczby n i k.'],
            output_format: ['Jeden wiersz: numery dzieci w kolejności odpadania.'],
            constraints: ['1 ≤ n ≤ 3000', '1 ≤ k ≤ 10⁹'],
            examples: [{ input: '6 2', note: 'Odpada 2 (parzyste — zmiana kierunku), więc liczenie idzie przeciwnie do wskazówek od 1: 1, 6 — odpada 6 (znowu zmiana). Od 1 zgodnie ze wskazówkami: 1, 3 — odpada 3. Od 4: 4, 5 — odpada 5. Od 1: 1, 4 — odpada 4, a na końcu 1.' }],
            hint: R`bool wPrawo = true;. Krok: cur = wPrawo ? nast[cur] : poprz[cur]; — tyle razy, ile wynosi (k - 1) % ile. Po wybraniu dziecka x usuń je, potem if (x % 2 == 0) wPrawo = !wPrawo; i cur = wPrawo ? nast[x] : poprz[x];. Usunięte x dalej pamięta dawnych sąsiadów, więc nast[x] i poprz[x] wskazują dzieci, które wciąż stoją w kółku.`,
            tests: () => ['1 1', '1 7', '2 1', '2 2', '7 3', '100 7', '3000 1', '3000 2', '3000 1000000000', '2999 999999999', '1000 13', '2048 4'],
            check: (inp) => { const t = nums(inp); return t.length === 2 && calk(t[0], 1, 3000) && calk(t[1], 1, 1e9) ? null : 'n k'; },
            solve: (inp) => { const [n, k] = nums(inp); return nawroty(n, k).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005];
int main() {
    int n, k;
    cin >> n >> k;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    bool wPrawo = true;
    int cur = 1, ile = n;
    while (ile > 0) {
        int kroki = (k - 1) % ile;
        for (int s = 0; s < kroki; s++) cur = wPrawo ? nast[cur] : poprz[cur];
        int x = cur;
        cout << x << " ";
        nast[poprz[x]] = nast[x];
        poprz[nast[x]] = poprz[x];
        ile--;
        if (x % 2 == 0) wPrawo = !wPrawo;
        cur = wPrawo ? nast[x] : poprz[x];
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-kolko-karty-w-obie-strony', krok: 6, level: 'srednie',
            title: 'Balony z karteczkami',
            short: 'Liczba na karteczce mówi, o ile i w którą stronę iść: dodatnia — zgodnie z ruchem wskazówek, ujemna — przeciwnie. Ruch liczysz modulo liczba balonów, które jeszcze wiszą.',
            tags: ['ruch o c albo o −c', 'modulo przy dużych liczbach', 'kółko dwukierunkowe'],
            statement: ['W kółku wisi n balonów o numerach od 1 do n, zgodnie z ruchem wskazówek zegara. W każdym balonie jest karteczka z liczbą całkowitą różną od zera. Najpierw pęka balon numer 1.',
                'Za każdym razem, gdy pęka balon z liczbą c na karteczce, następny pęka balon odległy o |c| balonów: zgodnie z ruchem wskazówek zegara, jeśli c > 0, a przeciwnie, jeśli c < 0. Liczą się tylko balony, które jeszcze wiszą. Wypisz numery balonów w kolejności pękania.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W drugim wierszu n liczb: karteczki w balonach od 1 do n.'],
            output_format: ['Jeden wiersz: numery balonów w kolejności pękania.'],
            constraints: ['1 ≤ n ≤ 3000', 'Liczby na karteczkach są różne od zera, a ich wartość bezwzględna to co najwyżej 10⁹.'],
            examples: [{ input: '5\n3 2 1 -3 -1', note: 'Pęka 1 z karteczką 3: trzy balony dalej (2, 3, 4) — pęka 4. Karteczka −3: trzy balony wstecz (3, 2, 5) — pęka 5. Karteczka −1: jeden balon wstecz — pęka 3. Karteczka 1: pęka 2.' }],
            hint: R`Po pęknięciu balonu x: ile--; jeśli coś jeszcze wisi, int kroki = (abs(c[x]) - 1) % ile; int cur = (c[x] > 0 ? nast[x] : poprz[x]); i jeszcze kroki razy cur = (c[x] > 0 ? nast[cur] : poprz[cur]);. Pierwszy krok robisz z pękniętego x — jego nast i poprz dalej wskazują sąsiadów, którzy wiszą.`,
            tests: (r) => {
                const gen = (n, max) => `${n}\n${Array.from({ length: n }, () => r.pick([-1, 1]) * r.int(1, max)).join(' ')}`;
                return ['1\n5', '1\n-1000000000', '2\n1 -1', '3\n-1 -1 -1', '4\n2 2 2 2', gen(10, 5), gen(100, 100), gen(3000, 1000000000), gen(3000, 3), gen(3000, 3000), `3000\n${Array(3000).fill(-1).join(' ')}`];
            },
            check: (inp) => { const t = nums(inp), n = t[0]; if (!calk(n, 1, 3000) || t.length !== n + 1) return 'dane'; return t.slice(1).every((c) => calk(c, -1e9, 1e9) && c !== 0) ? null : 'karteczki'; },
            solve: (inp) => { const t = nums(inp); return balony(t).join(' '); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005], c[3005];
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) cin >> c[i];
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    int x = 1, ile = n;
    while (true) {
        cout << x << " ";
        nast[poprz[x]] = nast[x];
        poprz[nast[x]] = poprz[x];
        ile--;
        if (ile == 0) break;
        int kroki = (abs(c[x]) - 1) % ile;
        int cur = (c[x] > 0 ? nast[x] : poprz[x]);
        for (int s = 0; s < kroki; s++) cur = (c[x] > 0 ? nast[cur] : poprz[cur]);
        x = cur;
    }
    cout << "\n";
    return 0;
}`,
        },
        {
            id: 'li-kolko-dwaj-liczacy', krok: 6, level: 'srednie',
            title: 'Dwaj wychowawcy',
            short: 'Dwa kursory w jednym kółku: pierwszy liczy zgodnie z ruchem wskazówek, drugi przeciwnie. Najpierw obaj wybierają, dopiero potem usuwasz — i uważaj, gdy wybiorą to samo dziecko.',
            tags: ['dwa kursory', 'liczenie w obie strony', 'najpierw wybór, potem usuwanie'],
            statement: ['n dzieci stoi w kółku, numery od 1 do n zgodnie z ruchem wskazówek zegara. Dwaj wychowawcy wybierają dzieci do sprzątania sali. Pierwszy zaczyna od dziecka 1 i odlicza k dzieci zgodnie z ruchem wskazówek zegara (dziecko, od którego zaczyna, liczy się jako pierwsze). Drugi zaczyna od dziecka n i odlicza m dzieci przeciwnie do ruchu wskazówek.',
                'Obaj wybierają naraz, a potem wybrane dzieci wychodzą z kółka (jeśli obaj wybrali to samo dziecko, wychodzi tylko ono). W następnej rundzie każdy wychowawca zaczyna liczyć od pierwszego dziecka, które zostało w kółku, idąc w swoim kierunku od dziecka, które sam przed chwilą wybrał. Rundy trwają, dopóki w kółku ktoś stoi.',
                'Dla każdej rundy wypisz numery wybranych dzieci: najpierw wybrane przez pierwszego wychowawcę, potem przez drugiego — albo jeden numer, jeśli wybrali to samo dziecko.'],
            input_format: ['Jeden wiersz: liczby n, k i m.'],
            output_format: ['Dla każdej rundy jeden wiersz z jednym albo dwoma numerami.'],
            constraints: ['1 ≤ n ≤ 3000', '1 ≤ k, m ≤ 10⁹'],
            examples: [{ input: '7 2 3', note: 'Pierwszy liczy 1, 2 — wybiera 2. Drugi liczy 7, 6, 5 — wybiera 5. Zostają 1 3 4 6 7. Pierwszy zaczyna od 3 (pierwsze dziecko za 2): 3, 4, a drugi od 4 (pierwsze przed 5): 4, 3, 1. Potem pierwszy liczy od 6: 6, 7, a drugi od 7: 7, 6, 3. Zostaje samo dziecko 6 — obaj wybierają właśnie je.' }],
            hint: R`Najpierw znajdź oba wybrane dzieci a i b (każdy kursor robi (k - 1) % ile albo (m - 1) % ile kroków, gdzie ile to liczba dzieci na początku rundy), dopiero potem usuń a i b (b tylko, jeśli b != a). Start na następną rundę: p = nast[a]; while (wyszedl[p]) p = nast[p]; i tak samo d = poprz[b]; while (wyszedl[d]) d = poprz[d]; — bo sąsiadem a mogło być właśnie wybrane b.`,
            tests: () => ['1 1 1', '2 1 1', '2 2 2', '3 1 3', '100 7 5', '3000 1 1', '3000 2 3', '3000 1000000000 999999999', '2999 17 17', '1000 1 1000', '500 999999937 2'],
            check: (inp) => { const t = nums(inp); return t.length === 3 && calk(t[0], 1, 3000) && calk(t[1], 1, 1e9) && calk(t[2], 1, 1e9) ? null : 'n k m'; },
            solve: (inp) => { const [n, k, m] = nums(inp); return dwaj(n, k, m).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[3005], poprz[3005];
bool wyszedl[3005];
int main() {
    int n, k, m;
    cin >> n >> k >> m;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
        wyszedl[i] = false;
    }
    int p = 1, d = n, ile = n;
    while (ile > 0) {
        int a = p, b = d;
        for (int s = 0; s < (k - 1) % ile; s++) a = nast[a];
        for (int s = 0; s < (m - 1) % ile; s++) b = poprz[b];
        if (a == b) cout << a << "\n";
        else cout << a << " " << b << "\n";
        nast[poprz[a]] = nast[a];
        poprz[nast[a]] = poprz[a];
        wyszedl[a] = true;
        ile--;
        if (b != a) {
            nast[poprz[b]] = nast[b];
            poprz[nast[b]] = poprz[b];
            wyszedl[b] = true;
            ile--;
        }
        if (ile == 0) break;
        p = nast[a];
        while (wyszedl[p]) p = nast[p];
        d = poprz[b];
        while (wyszedl[d]) d = poprz[d];
    }
    return 0;
}`,
        },
        {
            id: 'li-kolko-kto-zaczyna', krok: 6, level: 'trudne',
            title: 'Kto ma zacząć?',
            short: 'Przesunięcie startu o jedno dziecko przesuwa całą zabawę o jedno dziecko — także zwycięzcę. Jedna symulacja od dziecka 1 wystarczy, a każde pytanie to jeden wzór z modulo.',
            tags: ['jedna symulacja, wiele pytań', 'obrót kółka', 'reszta z liczby ujemnej'],
            statement: ['n dzieci stoi w kółku (numery od 1 do n zgodnie z ruchem wskazówek zegara), wyliczanka ma k sylab, a zasady są takie jak w zadaniu „Wyliczanka”: dziecko, na które wypada ostatnia sylaba, odpada, a następne liczenie zaczyna się od dziecka zaraz za nim. Tym razem to ty decydujesz, od którego dziecka zaczyna się pierwsze liczenie.',
                'Dostajesz q pytań. W każdym jest numer dziecka x: wypisz, od którego dziecka trzeba zacząć pierwsze liczenie, żeby to x zostało w kółku jako ostatnie.'],
            input_format: ['W pierwszym wierszu liczby n, k i q.', 'W drugim wierszu q numerów dzieci x.'],
            output_format: ['q wierszy: odpowiedzi na kolejne pytania.'],
            constraints: ['1 ≤ n ≤ 5000', '1 ≤ k ≤ 10⁹', '1 ≤ q ≤ 5000', '1 ≤ x ≤ n'],
            examples: [{ input: '7 3 3\n4 1 7', note: 'Gdy liczenie zaczyna się od dziecka 1, zostaje dziecko 4 — stąd pierwsza odpowiedź. Start od dziecka 5 to ta sama zabawa obrócona o 4 miejsca, więc zostaje dziecko 4 + 4 = 8, czyli po okrążeniu 1. Start od 4 to obrót o 3: zostaje 4 + 3 = 7.' }],
            hint: R`Zasymuluj zabawę raz, od dziecka 1, jak w „Kto zostanie ostatni?” — zostaje dziecko w. Start od dziecka s to ta sama zabawa obrócona o s − 1 miejsc, więc zostaje dziecko (w - 1 + s - 1) % n + 1. Żeby zostało x: s = ((x - w) % n + n) % n + 1 — dodanie n chroni przed ujemną resztą, bo w C++ (-3) % 7 daje -3.`,
            tests: (r) => {
                const gen = (n, k, q) => `${n} ${k} ${q}\n${r.arr(q, 1, n).join(' ')}`;
                return ['1 1 1\n1', '2 1 2\n1 2', '2 2 2\n1 2', '5 1000000000 5\n1 2 3 4 5', gen(10, 3, 10), gen(100, 1000, 100), gen(5000, 1000000000, 5000), gen(5000, 1, 5000), gen(4999, 2, 5000), gen(3000, 777, 4000), gen(5000, 123456789, 1)];
            },
            check: (inp) => { const t = nums(inp), [n, k, q] = t; if (!calk(n, 1, 5000) || !calk(k, 1, 1e9) || !calk(q, 1, 5000) || t.length !== 3 + q) return 'dane'; return t.slice(3).every((x) => calk(x, 1, n)) ? null : 'x'; },
            solve: (inp) => { const t = nums(inp), [n, k] = t, w = ostatni(n, k); return t.slice(3).map((x) => ((((x - w) % n) + n) % n) + 1).join('\n'); },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int nast[5005], poprz[5005];
int main() {
    int n, k, q;
    cin >> n >> k >> q;
    for (int i = 1; i <= n; i++) {
        nast[i] = i % n + 1;
        poprz[i % n + 1] = i;
    }
    int cur = 1, ile = n;
    while (ile > 1) {
        int kroki = (k - 1) % ile;
        for (int s = 0; s < kroki; s++) cur = nast[cur];
        nast[poprz[cur]] = nast[cur];
        poprz[nast[cur]] = poprz[cur];
        cur = nast[cur];
        ile--;
    }
    int w = cur;
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        cout << ((x - w) % n + n) % n + 1 << "\n";
    }
    return 0;
}`,
        },
    ];
};
