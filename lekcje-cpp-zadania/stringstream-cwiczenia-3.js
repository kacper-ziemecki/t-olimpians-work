// Stringstream — ćwiczenia w trakcie lekcji, części 7–8: wiersz jako polecenie (pierwsze słowo mówi, co zrobić, dalej argumenty —
// liczby, opcjonalne liczby albo reszta wiersza przez getline(ss >> ws, reszta)) oraz parsowanie formatów z prawdziwego świata
// (czasy 1h30m, ułamki, szablony {imie}, adresy, punkty w różnych zapisach, zdania, zagnieżdżone wywołania funkcji, wielomiany).
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { fx, safe } = h;
    const P = require('./stringstream-pomoc');
    const { slowaZ, wiersze, odstepy, losy, calk, czyInt, IMIONA, PRODUKTY, MIASTA, SLOWA, pad2, dniWMiesiacu } = P;
    const R = String.raw;
    const suma = (a) => a.reduce((x, y) => x + y, 0);
    const czyN = (l0, lo, hi) => /^\d+$/.test(l0) && calk(Number(l0), lo, hi);
    const zN = (inp, lo, hi) => { const l = wiersze(inp); return czyN(l[0], lo, hi) && l.length === Number(l[0]) + 1 ? l.slice(1) : null; };
    const nwd = (a, b) => (b === 0 ? Math.abs(a) : nwd(b, a % b));
    // Tekst z liter, cyfr i kilku znaków, czasem z podwójnymi spacjami w środku (bez spacji na brzegach).
    const tekst = (r, a, b) => {
        const n = r.int(a, b), t = [];
        for (let i = 0; i < n; i++) {
            let w = r() < 0.7 ? r.pick(SLOWA) : r.word(r.int(1, 6), 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789');
            if (r() < 0.15) w = w[0].toUpperCase() + w.slice(1);
            if (r() < 0.12) w += r.pick(['.', ',', '!', '?']);
            t.push(w);
        }
        return odstepy(r, t, 2);
    };
    // Wyrażenie z ss-wywolania-funkcji: liczba albo nazwa(arg, arg, …) — zwraca wartość i pozycję za wyrażeniem.
    const parsujWyr = (s) => {
        let i = 0;
        const ws = () => { while (s[i] === ' ') i++; };
        const wyr = () => {
            ws();
            const liczba = s.slice(i).match(/^-?\d+/);
            if (liczba) {
                i += liczba[0].length;
                const v = Number(liczba[0]);
                if (!calk(v, -100, 100)) throw new Error('zakres');
                return v;
            }
            const m = s.slice(i).match(/^(suma|max|min|abs|roznica)\(/);
            if (!m) throw new Error('nazwa');
            i += m[0].length;
            const a = [];
            for (;;) {
                a.push(wyr());
                ws();
                const c = s[i++];
                if (c === ')') break;
                if (c !== ',') throw new Error('przecinek');
            }
            if (m[1] === 'abs') { if (a.length !== 1) throw new Error('abs'); return Math.abs(a[0]); }
            if (m[1] === 'roznica') { if (a.length !== 2) throw new Error('roznica'); return a[0] - a[1]; }
            if (m[1] === 'suma') return suma(a);
            return m[1] === 'max' ? Math.max(...a) : Math.min(...a);
        };
        const v = wyr();
        ws();
        return { v: v + 0, i };
    };
    // Wyrazy wielomianu bez spacji (3x^2-2x+5) jako pary [współczynnik, potęga] — tak jak w wzorcówce C++.
    const wyrazy = (w) => w.replace(/(?!^)-/g, '+-').split('+').filter(Boolean).map((x) => {
        const p = x.indexOf('x');
        if (p < 0) return [Number(x), 0];
        const a = x.slice(0, p);
        return [a === '' ? 1 : a === '-' ? -1 : Number(a), p + 1 < x.length ? Number(x.slice(p + 2)) : 1];
    });
    // Polecenie z ss-polecenia-tekstowe: ss >> p; (POWTORZ: ss >> k;) getline(ss >> ws, t).
    const rozbierzPolecenie = (w) => {
        const m = w.match(/^ *(\S+) +(\S.*)$/);
        if (!m) return null;
        if (m[1] !== 'POWTORZ') return { p: m[1], k: 1, t: m[2] };
        const q = m[2].match(/^(\d+) +(\S.*)$/);
        return q ? { p: m[1], k: Number(q[1]), t: q[2] } : null;
    };

    return [
        // ================================================================ KROK 7 · polecenia w wierszach
        {
            id: 'ss-kalkulator-polecen', krok: 7, level: 'latwe',
            title: 'Kalkulator poleceń',
            short: 'Każdy wiersz to polecenie i liczby: SUMA 1 2 3, MAX 5 1 9… Pierwsze słowo wczytaj do stringa, liczby — pętlą while (ss >> x), a potem zdecyduj, co policzyć.',
            tags: ['ss >> polecenie', 'argumenty do vectora', 'if po nazwie polecenia'],
            statement: ['Każdy wiersz wejścia to jedno polecenie: nazwa i po niej liczby całkowite. Polecenia to SUMA (suma liczb), ILOCZYN (iloczyn), MAX (największa liczba), MIN (najmniejsza) i ILE (ile jest liczb).',
                'Dla każdego wiersza wypisz wynik polecenia.',
                'To najprostszy „interpreter”: stringstream ss(linia); ss >> polecenie; a potem liczby do wektora — tyle, ile ich jest. Dopiero mając wszystkie argumenty, sprawdzasz nazwę polecenia i liczysz.'],
            input_format: ['Kilka wierszy; w każdym nazwa polecenia i liczby całkowite oddzielone spacjami.'],
            output_format: ['Dla każdego wiersza wejścia wynik polecenia.'],
            constraints: ['od 1 do 1000 wierszy', 'w każdym poleceniu od 1 do 20 liczb, a w ILOCZYN najwyżej 6', '−1000 ≤ każda liczba ≤ 1000'],
            examples: [{ input: 'SUMA 1 2 3\nILOCZYN 2 -3 4\nMAX 5 1 9\nMIN 5 1 9\nILE 7 7 7 7', note: 'Kolejne wyniki: 6, −24, 9, 1 i 4. Iloczyn sześciu liczb rzędu 1000 to aż 10¹⁸ — liczy się w long long.' }],
            hint: R`stringstream ss(linia); string p; ss >> p; vector<long long> v; long long x; while (ss >> x) v.push_back(x); if (p == "SUMA") { … } else if (p == "ILOCZYN") { … } …`,
            tests: (r) => {
                const POL = ['SUMA', 'ILOCZYN', 'MAX', 'MIN', 'ILE'];
                const wiersz = () => { const p = r.pick(POL), k = r.int(1, p === 'ILOCZYN' ? 6 : 20); return odstepy(r, [p, ...losy(r, k, -1000, 1000)], 2); };
                const gen = (n) => Array.from({ length: n }, wiersz).join('\n');
                return [gen(1000), gen(20), 'ILOCZYN 1000 1000 1000 1000 1000 1000\nILOCZYN -1000 1000 1000 1000 1000 1000\nILOCZYN 0 5', 'MAX -5\nMIN -5\nILE -5\nSUMA -5'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 1000) && l.every((w) => {
                    const [p, ...a] = slowaZ(w);
                    return ['SUMA', 'ILOCZYN', 'MAX', 'MIN', 'ILE'].includes(p) && calk(a.length, 1, p === 'ILOCZYN' ? 6 : 20) && a.every((s) => /^-?\d+$/.test(s) && calk(Number(s), -1000, 1000));
                }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => {
                const [p, ...s] = slowaZ(w), a = s.map(Number);
                if (p === 'SUMA') return String(suma(a));
                if (p === 'ILOCZYN') return String(s.reduce((x, y) => x * BigInt(y), 1n));
                if (p === 'MAX') return String(Math.max(...a));
                if (p === 'MIN') return String(Math.min(...a));
                return String(a.length);
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string p;
        ss >> p;
        vector<long long> v;
        long long x;
        while (ss >> x) v.push_back(x);
        long long w = v[0];
        if (p == "SUMA") {
            w = 0;
            for (long long y : v) w += y;
        } else if (p == "ILOCZYN") {
            w = 1;
            for (long long y : v) w *= y;
        } else if (p == "MAX") {
            for (long long y : v) w = max(w, y);
        } else if (p == "MIN") {
            for (long long y : v) w = min(w, y);
        } else {
            w = v.size();
        }
        cout << w << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-polecenia-tekstowe', krok: 7, level: 'latwe',
            title: 'Polecenia na tekście',
            short: 'WIELKIE ala  ma kota → ALA  MA KOTA. Po słowie-poleceniu reszta wiersza to tekst — razem ze spacjami. Weź go przez getline(ss >> ws, tekst).',
            tags: ['getline(ss >> ws, tekst)', 'reszta wiersza ze spacjami', 'POWTORZ k tekst'],
            statement: ['Każdy wiersz wejścia to polecenie i tekst. Polecenia to: WIELKIE (tekst wielkimi literami), MALE (małymi literami), ODWROC (tekst od końca), DLUGOSC (liczba znaków tekstu, spacje też się liczą) i POWTORZ k (tekst powtórzony k razy, kolejne kopie oddzielone jedną spacją).',
                'Dla każdego wiersza wypisz wynik polecenia. Tekst to wszystko, co stoi po poleceniu (a w POWTORZ — po liczbie k), bez spacji na początku — ale spacje w środku tekstu, także podwójne, są jego częścią i muszą zostać.',
                'Gdybyś czytał tekst słowo po słowie przez >>, zgubiłbyś podwójne spacje. Dlatego po ss >> polecenie (i ewentualnie ss >> k) weź resztę wiersza przez getline(ss >> ws, tekst) — ws zjada spacje oddzielające polecenie od tekstu.'],
            input_format: ['Kilka wierszy; w każdym polecenie, w POWTORZ liczba k, a potem tekst.'],
            output_format: ['Dla każdego wiersza wejścia wynik polecenia.'],
            constraints: ['od 1 do 200 wierszy', 'tekst ma od 1 do 80 znaków: litery, cyfry, spacje i znaki . , ! ?', '1 ≤ k ≤ 3'],
            examples: [{ input: 'WIELKIE ala  ma kota\nODWROC Ala ma kota!\nDLUGOSC a  b\nPOWTORZ 3 hej!\nMALE   OLIMPIADA Informatyczna', note: 'Podwójna spacja w ala  ma zostaje. a  b ma 4 znaki. W ostatnim wierszu spacje między poleceniem a tekstem nie należą do tekstu.' }],
            hint: R`ss >> polecenie; int k = 1; if (polecenie == "POWTORZ") ss >> k; string tekst; getline(ss >> ws, tekst); a potem toupper / tolower w pętli po znakach albo reverse(tekst.begin(), tekst.end()).`,
            tests: (r) => {
                const POL = ['WIELKIE', 'MALE', 'ODWROC', 'DLUGOSC', 'POWTORZ'];
                const wiersz = () => { const p = r.pick(POL), t = tekst(r, 1, 8).slice(0, 80).trim(); return `${p}${' '.repeat(r.int(1, 3))}${p === 'POWTORZ' ? `${r.int(1, 3)}${' '.repeat(r.int(1, 2))}` : ''}${t}`; };
                const gen = (n) => Array.from({ length: n }, wiersz).join('\n');
                return [gen(200), gen(15), 'DLUGOSC x', 'POWTORZ 1 a  b', 'ODWROC 12 34'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 200) && l.every((w) => {
                    const p = rozbierzPolecenie(w);
                    return p && ['WIELKIE', 'MALE', 'ODWROC', 'DLUGOSC', 'POWTORZ'].includes(p.p) && calk(p.k, 1, 3) && /^[A-Za-z0-9 .,!?]{1,80}$/.test(p.t) && !p.t.endsWith(' ');
                }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => {
                const { p, k, t } = rozbierzPolecenie(w);
                if (p === 'WIELKIE') return t.toUpperCase();
                if (p === 'MALE') return t.toLowerCase();
                if (p === 'ODWROC') return [...t].reverse().join('');
                if (p === 'DLUGOSC') return String(t.length);
                return Array(k).fill(t).join(' ');
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string p, tekst;
        int k = 1;
        ss >> p;
        if (p == "POWTORZ") ss >> k;
        getline(ss >> ws, tekst);
        if (p == "WIELKIE") {
            for (char &c : tekst) c = toupper(c);
            cout << tekst << "\n";
        } else if (p == "MALE") {
            for (char &c : tekst) c = tolower(c);
            cout << tekst << "\n";
        } else if (p == "ODWROC") {
            reverse(tekst.begin(), tekst.end());
            cout << tekst << "\n";
        } else if (p == "DLUGOSC") {
            cout << tekst.size() << "\n";
        } else {
            for (int i = 0; i < k; i++) {
                if (i > 0) cout << " ";
                cout << tekst;
            }
            cout << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'ss-kasa-sklepowa', krok: 7, level: 'srednie',
            title: 'Kasa sklepowa',
            short: 'Wiersz z kasy to kod produktu i — nie zawsze — liczba sztuk. Gdy liczby nie ma, czytanie się nie uda i przyjmujesz 1. Kod z minusem to storno.',
            tags: ['opcjonalny argument: if (!(ss >> q)) q = 1', 'storno: kod[0] == \'-\'', 'map z cennikiem'],
            statement: ['W pierwszym wierszu jest liczba n, a w kolejnych n wierszach cennik: kod produktu, nazwa i cena w złotych (liczba całkowita). Dalej, aż do końca wejścia, stoją wiersze z kasy. Każdy z nich to: kod (kasjer skanuje 1 sztukę), kod i liczba sztuk q, kod z minusem przed nim (storno — kasjer anuluje 1 sztukę) albo kod z minusem i liczba sztuk do anulowania, albo słowo SUMA.',
                'Po każdym SUMA wypisz Suma: S — ile w tej chwili kosztują zakupy. Na końcu wypisz Paragon: i dla każdego produktu, którego na koniec jest więcej niż 0 sztuk, wiersz nazwa x ilosc = wartosc — w kolejności, w jakiej produkty po raz pierwszy pojawiły się na kasie. Ostatni wiersz to Razem: S.',
                'Liczba sztuk jest opcjonalna: po ss >> kod spróbuj ss >> q — jeśli się nie uda, nic się nie stało, po prostu q = 1. Storno rozpoznasz po pierwszym znaku kodu.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W n kolejnych wierszach kod, nazwa i cena.', 'Dalej wiersze z kasy: kod, kod q, -kod, -kod q albo SUMA.'],
            output_format: ['Suma: S po każdym poleceniu SUMA.', 'Paragon: i wiersze nazwa x ilosc = wartosc.', 'Razem: S'],
            constraints: ['1 ≤ n ≤ 100, kody to liczby trzycyfrowe, ceny od 1 do 1000 zł', 'od 1 do 1000 wierszy z kasy', '1 ≤ q ≤ 20', 'storno nigdy nie anuluje więcej sztuk, niż jest w koszyku'],
            examples: [{ input: '3\n101 chleb 5\n102 mleko 4\n205 kawa 25\n101\n102 3\nSUMA\n-102\n101 2\nSUMA', note: 'Chleb i 3 mleka to 5 + 12 = 17 zł. Potem jedno mleko anulowane, a dwa chleby dołożone: 15 + 8 = 23 zł. Kawy nikt nie kupił, więc nie ma jej na paragonie.' }],
            hint: R`string kod; ss >> kod; if (kod == "SUMA") { … continue; } long long q; if (!(ss >> q)) q = 1; int znak = 1; if (kod[0] == '-') { znak = -1; kod = kod.substr(1); } a potem ile[kod] += znak * q; suma += znak * q * cena[kod];`,
            tests: (r) => {
                const gen = (n, m) => {
                    const kody = r.shuffle(Array.from({ length: 900 }, (_, i) => String(100 + i))).slice(0, n), nazwy = r.shuffle(PRODUKTY);
                    const cennik = kody.map((k, i) => `${k} ${nazwy[i % nazwy.length]}${i >= nazwy.length ? i : ''} ${r.int(1, 1000)}`);
                    const kosz = new Map(), out = [];
                    for (let i = 0; i < m; i++) {
                        const p = r(), wkoszu = [...kosz].filter(([, q]) => q > 0);
                        if (p < 0.12) out.push('SUMA');
                        else if (p < 0.27 && wkoszu.length) {
                            const [k, q] = r.pick(wkoszu), ile = r.int(1, Math.min(q, 20));
                            kosz.set(k, q - ile);
                            out.push(ile === 1 && r() < 0.6 ? `-${k}` : `-${k} ${ile}`);
                        } else {
                            const k = r.pick(kody), ile = r() < 0.5 ? 1 : r.int(1, 20);
                            kosz.set(k, (kosz.get(k) || 0) + ile);
                            out.push(ile === 1 && r() < 0.6 ? k : `${k} ${ile}`);
                        }
                    }
                    if (out[out.length - 1] !== 'SUMA') out.push('SUMA');
                    return [n, ...cennik, ...out].join('\n');
                };
                return [gen(100, 999), gen(5, 30), gen(1, 3), gen(20, 200)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 1, 100)) return 'dane';
                const n = Number(l[0]), cennik = new Map(), kosz = new Map();
                for (const w of l.slice(1, n + 1)) { const m = w.match(/^(\d{3}) ([a-z]+\d*) (\d+)$/); if (!m || !calk(+m[3], 1, 1000) || cennik.has(m[1])) return 'cennik'; cennik.set(m[1], +m[3]); }
                const kasa = l.slice(n + 1);
                if (!calk(kasa.length, 1, 1000)) return 'kasa';
                for (const w of kasa) {
                    if (w === 'SUMA') continue;
                    const m = w.match(/^(-?)(\d{3})(?: (\d+))?$/), q = m && m[3] ? Number(m[3]) : 1;
                    if (!m || !cennik.has(m[2]) || !calk(q, 1, 20)) return 'wiersz';
                    const teraz = (kosz.get(m[2]) || 0) + (m[1] ? -q : q);
                    if (teraz < 0) return 'storno';
                    kosz.set(m[2], teraz);
                }
                return null;
            },
            solve: (inp) => {
                const l = wiersze(inp), n = Number(l[0]), cennik = new Map(), out = [], kosz = new Map();
                for (const w of l.slice(1, n + 1)) { const [k, nz, c] = w.split(' '); cennik.set(k, [nz, Number(c)]); }
                let s = 0;
                for (const w of l.slice(n + 1)) {
                    if (w === 'SUMA') { out.push(`Suma: ${s}`); continue; }
                    const m = w.match(/^(-?)(\d{3})(?: (\d+))?$/), q = (m[3] ? Number(m[3]) : 1) * (m[1] ? -1 : 1);
                    kosz.set(m[2], (kosz.get(m[2]) || 0) + q);
                    s += q * cennik.get(m[2])[1];
                }
                out.push('Paragon:');
                for (const [k, q] of kosz) if (q > 0) out.push(`${cennik.get(k)[0]} x ${q} = ${q * cennik.get(k)[1]}`);
                out.push(`Razem: ${s}`);
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    map<string, string> nazwa;
    map<string, long long> cena;
    for (int i = 0; i < n; i++) {
        string k, nz;
        long long c;
        cin >> k >> nz >> c;
        nazwa[k] = nz;
        cena[k] = c;
    }
    cin.ignore();
    map<string, long long> ile;
    vector<string> kolejnosc;
    long long suma = 0;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string kod;
        ss >> kod;
        if (kod == "SUMA") {
            cout << "Suma: " << suma << "\n";
            continue;
        }
        long long q;
        if (!(ss >> q)) q = 1;
        int znak = 1;
        if (kod[0] == '-') {
            znak = -1;
            kod = kod.substr(1);
        }
        if (!ile.count(kod)) kolejnosc.push_back(kod);
        ile[kod] += znak * q;
        suma += znak * q * cena[kod];
    }
    cout << "Paragon:\n";
    for (string k : kolejnosc) {
        if (ile[k] > 0) cout << nazwa[k] << " x " << ile[k] << " = " << ile[k] * cena[k] << "\n";
    }
    cout << "Razem: " << suma << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-lista-zadan', krok: 7, level: 'srednie',
            title: 'Lista zadań',
            short: 'Polecenia DODAJ tekst, ZROBIONE k, USUN k i POKAZ. Tekst zadania to reszta wiersza (getline po ws), numer k to zwykłe ss >> k.',
            tags: ['DODAJ + reszta wiersza', 'ZROBIONE k / USUN k', 'vector<pair<string, bool>>'],
            statement: ['Każdy wiersz wejścia to polecenie dla listy zadań do zrobienia (na początku pustej): DODAJ tekst dopisuje zadanie na koniec listy, ZROBIONE k oznacza k-te zadanie jako zrobione, USUN k usuwa k-te zadanie (dalsze zadania przesuwają się o jedno miejsce w górę), a POKAZ wypisuje listę.',
                'Na polecenie POKAZ wypisz każde zadanie w wierszu k. [x] tekst (zrobione) albo k. [ ] tekst (niezrobione), numerując od 1 — albo Lista jest pusta. Jeśli ZROBIONE albo USUN dostanie numer, którego na liście nie ma, wypisz Nie ma zadania k.',
                'Tekst zadania to cała reszta wiersza po DODAJ — ze spacjami w środku. Weź go przez getline(ss >> ws, tekst).'],
            input_format: ['Kilka wierszy z poleceniami DODAJ, ZROBIONE, USUN i POKAZ.'],
            output_format: ['Wynik każdego polecenia POKAZ oraz komunikaty Nie ma zadania k.'],
            constraints: ['od 1 do 500 poleceń', 'tekst zadania ma od 1 do 40 znaków', '1 ≤ k ≤ 1000'],
            examples: [{ input: 'DODAJ kupic mleko\nDODAJ odrobic  zadanie domowe\nZROBIONE 1\nPOKAZ\nUSUN 1\nZROBIONE 5\nPOKAZ', note: 'Po usunięciu pierwszego zadania odrobic  zadanie domowe staje się zadaniem nr 1. Zadania nr 5 nie ma. Podwójna spacja w tekście zostaje.' }],
            hint: R`vector<pair<string, bool>> lista; … if (p == "DODAJ") { getline(ss >> ws, tekst); lista.push_back({tekst, false}); } else if (p == "USUN") { ss >> k; if (k < 1 || k > lista.size()) … else lista.erase(lista.begin() + k - 1); }`,
            tests: (r) => {
                const gen = (m, maxPokaz) => {
                    const out = [];
                    let len = 0, pokaz = 0;
                    for (let i = 0; i < m; i++) {
                        const p = r();
                        if (p < 0.4 || len === 0 && p < 0.6) { out.push(`DODAJ ${tekst(r, 1, 5).slice(0, 40).trim()}`); len++; } else if (p < 0.65) out.push(`ZROBIONE ${r() < 0.85 && len ? r.int(1, len) : r.int(1, len + 5)}`);
                        else if (p < 0.85) { const k = r() < 0.85 && len ? r.int(1, len) : r.int(len + 1, len + 5); out.push(`USUN ${k}`); if (k <= len) len--; } else if (pokaz < maxPokaz) { out.push('POKAZ'); pokaz++; } else out.push(`ZROBIONE ${r.int(1, 1000)}`);
                    }
                    out.push('POKAZ');
                    return out.join('\n');
                };
                return [gen(499, 12), gen(20, 3), 'POKAZ\nUSUN 1\nDODAJ a\nPOKAZ', gen(100, 5)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 500) && l.every((w) => {
                    if (w === 'POKAZ') return true;
                    const m = w.match(/^(ZROBIONE|USUN) (\d+)$/);
                    if (m) return calk(Number(m[2]), 1, 1000);
                    const d = w.match(/^DODAJ (\S.*)$/);
                    return d && d[1].length <= 40 && !d[1].endsWith(' ');
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const lista = [], out = [];
                for (const w of wiersze(inp)) {
                    if (w === 'POKAZ') { if (!lista.length) out.push('Lista jest pusta'); lista.forEach(([t, z], i) => out.push(`${i + 1}. [${z ? 'x' : ' '}] ${t}`)); continue; }
                    const [p, ...reszta] = w.split(' ');
                    if (p === 'DODAJ') { lista.push([w.slice(6), false]); continue; }
                    const k = Number(reszta[0]);
                    if (k > lista.length) { out.push(`Nie ma zadania ${k}`); continue; }
                    if (p === 'ZROBIONE') lista[k - 1][1] = true; else lista.splice(k - 1, 1);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<pair<string, bool>> lista;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string p;
        ss >> p;
        if (p == "DODAJ") {
            string tekst;
            getline(ss >> ws, tekst);
            lista.push_back({tekst, false});
        } else if (p == "POKAZ") {
            if (lista.empty()) cout << "Lista jest pusta\n";
            for (int i = 0; i < (int)lista.size(); i++) {
                cout << i + 1 << ". [" << (lista[i].second ? "x" : " ") << "] " << lista[i].first << "\n";
            }
        } else {
            int k;
            ss >> k;
            if (k < 1 || k > (int)lista.size()) {
                cout << "Nie ma zadania " << k << "\n";
            } else if (p == "ZROBIONE") {
                lista[k - 1].second = true;
            } else {
                lista.erase(lista.begin() + k - 1);
            }
        }
    }
    return 0;
}`,
        },
        {
            id: 'ss-dziennik-ocen', krok: 7, level: 'srednie',
            title: 'Dziennik ocen',
            short: 'OCENA Ala 5 4 dopisuje oceny, SREDNIA Ala pyta o średnią, NAJLEPSZY — o ucznia z najlepszą średnią. Polecenia z różną liczbą argumentów.',
            tags: ['map<string, pair<int, int>>', 'OCENA imie oceny…', 'średnia z dwoma miejscami'],
            statement: ['Każdy wiersz wejścia to polecenie dla dziennika: OCENA imie o1 o2 … dopisuje uczniowi jedną albo więcej ocen, SREDNIA imie pyta o średnią ucznia, a NAJLEPSZY — o ucznia z najwyższą średnią.',
                'Na SREDNIA imie wypisz imie: S.SS (średnia z dwoma cyframi po kropce) albo imie: brak ocen, jeśli uczeń nie dostał jeszcze żadnej oceny. Na NAJLEPSZY wypisz Najlepszy: imie (S.SS) — przy remisie średnich wygrywa imię wcześniejsze alfabetycznie — albo Najlepszy: brak, jeśli nikt nie ma ocen.',
                'Dla każdego ucznia wystarczy pamiętać sumę i liczbę ocen: map<string, pair<int, int>>. Mapa trzyma imiona w kolejności alfabetycznej, więc przy szukaniu najlepszego wystarczy porównanie ostre >.'],
            input_format: ['Kilka wierszy z poleceniami OCENA, SREDNIA i NAJLEPSZY.'],
            output_format: ['Wynik każdego polecenia SREDNIA i NAJLEPSZY.'],
            constraints: ['od 1 do 1000 poleceń', 'oceny to liczby od 1 do 6, w jednym poleceniu OCENA od 1 do 10 ocen', 'imiona to od 2 do 12 liter'],
            examples: [{ input: 'OCENA Ala 5 4\nOCENA Ola 6\nSREDNIA Ala\nSREDNIA Ela\nNAJLEPSZY\nOCENA Ala 6 6\nNAJLEPSZY', note: 'Najpierw Ala ma 4.50, a Ola 6.00. Po dwóch szóstkach Ala ma (5 + 4 + 6 + 6) / 4 = 5.25 — Ola nadal prowadzi.' }],
            hint: R`map<string, pair<int, int>> d; OCENA: ss >> imie; while (ss >> o) { d[imie].first += o; d[imie].second++; }. NAJLEPSZY: for (auto p : d) { double sr = (double)p.second.first / p.second.second; if (sr > rekord) … }`,
            tests: (r) => {
                const gen = (m, nUcz) => {
                    const ucz = r.shuffle(IMIONA).slice(0, nUcz), d = new Map(), out = [];
                    const sr = (x) => x[0] / x[1];
                    while (out.length < m) {
                        const p = r();
                        if (p < 0.55) { const im = r.pick(ucz), o = losy(r, r.int(1, 10), 1, 6), x = d.get(im) || [0, 0]; d.set(im, [x[0] + suma(o), x[1] + o.length]); out.push(odstepy(r, ['OCENA', im, ...o], 1)); } else if (p < 0.85) {
                            const im = r.pick(ucz), x = d.get(im);
                            if (!x || safe(sr(x), 2)) out.push(`SREDNIA ${im}`);
                        } else {
                            let best = null;
                            for (const [im, x] of [...d].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (!best || sr(x) > sr(best[1])) best = [im, x];
                            if (!best || safe(sr(best[1]), 2)) out.push('NAJLEPSZY');
                        }
                    }
                    return out.join('\n');
                };
                return [gen(1000, 30), gen(30, 4), 'NAJLEPSZY\nSREDNIA Ala', gen(200, 2), 'OCENA Ola 5\nOCENA Ala 5\nNAJLEPSZY'];
            },
            check: (inp) => {
                const l = wiersze(inp), d = new Map();
                if (!calk(l.length, 1, 1000)) return 'dane';
                for (const w of l) {
                    const t = slowaZ(w);
                    if (t[0] === 'OCENA') {
                        if (!/^[A-Za-z]{2,12}$/.test(t[1] || '') || !calk(t.length - 2, 1, 10) || !t.slice(2).every((s) => /^[1-6]$/.test(s))) return 'ocena';
                        const x = d.get(t[1]) || [0, 0];
                        d.set(t[1], [x[0] + suma(t.slice(2).map(Number)), x[1] + t.length - 2]);
                    } else if (t[0] === 'SREDNIA') {
                        if (t.length !== 2 || !/^[A-Za-z]{2,12}$/.test(t[1])) return 'srednia';
                        const x = d.get(t[1]);
                        if (x && !safe(x[0] / x[1], 2)) return 'zaokraglenie';
                    } else if (!(t[0] === 'NAJLEPSZY' && t.length === 1)) return 'polecenie';
                }
                return null;
            },
            solve: (inp) => {
                const d = new Map(), out = [];
                for (const w of wiersze(inp)) {
                    const t = slowaZ(w);
                    if (t[0] === 'OCENA') { const x = d.get(t[1]) || [0, 0]; d.set(t[1], [x[0] + suma(t.slice(2).map(Number)), x[1] + t.length - 2]); } else if (t[0] === 'SREDNIA') {
                        const x = d.get(t[1]);
                        out.push(`${t[1]}: ${x ? fx(x[0] / x[1], 2) : 'brak ocen'}`);
                    } else {
                        let best = null;
                        for (const [im, x] of [...d].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (!best || x[0] / x[1] > best[1][0] / best[1][1]) best = [im, x];
                        out.push(best ? `Najlepszy: ${best[0]} (${fx(best[1][0] / best[1][1], 2)})` : 'Najlepszy: brak');
                    }
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    map<string, pair<int, int>> d;
    string linia;
    cout << fixed << setprecision(2);
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string p, imie;
        ss >> p;
        if (p == "OCENA") {
            ss >> imie;
            int o;
            while (ss >> o) {
                d[imie].first += o;
                d[imie].second++;
            }
        } else if (p == "SREDNIA") {
            ss >> imie;
            if (d.count(imie) == 0) cout << imie << ": brak ocen\n";
            else cout << imie << ": " << (double)d[imie].first / d[imie].second << "\n";
        } else {
            string kto;
            double rekord = -1;
            for (auto u : d) {
                double sr = (double)u.second.first / u.second.second;
                if (sr > rekord) {
                    rekord = sr;
                    kto = u.first;
                }
            }
            if (kto == "") cout << "Najlepszy: brak\n";
            else cout << "Najlepszy: " << kto << " (" << rekord << ")\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'ss-figury-z-bledami', krok: 7, level: 'srednie',
            title: 'Figury z błędami',
            short: 'KWADRAT 3, KOLO 2, TROJKAT 3 4 5 — ale też KWADRAT 3 4, KOLO x czy TROJKAT 1 2 10. Sprawdź nazwę, liczbę i poprawność argumentów, zanim policzysz pole.',
            tags: ['argumenty jako słowa', 'czy to liczba?', 'BLAD przy złych danych'],
            statement: ['Każdy wiersz wejścia to polecenie obliczenia pola figury: KWADRAT a, PROSTOKAT a b, KOLO r albo TROJKAT a b c (trójkąt o bokach a, b, c). Niestety dane wpisywał ktoś nieuważny: zdarzają się nieznane nazwy, za mało albo za dużo argumentów, argumenty, które nie są liczbami całkowitymi, liczby niedodatnie i trójkąty, które nie istnieją.',
                'Dla każdego wiersza wypisz pole figury z dokładnie dwiema cyframi po kropce albo BLAD, jeśli polecenie jest niepoprawne. Polecenie jest poprawne, gdy nazwa jest znana, argumentów jest dokładnie tyle, ile trzeba, każdy jest liczbą całkowitą większą od zera, a w trójkącie każdy bok jest krótszy od sumy dwóch pozostałych.',
                'Pole koła to π · r² (użyj M_PI albo acos(-1)), a pole trójkąta policzysz wzorem Herona: 0.25 · √((a + b + c)(−a + b + c)(a − b + c)(a + b − c)). Argumenty wczytuj jako słowa i każde sprawdzaj strumieniem: t >> x && !(t >> c).'],
            input_format: ['Kilka wierszy; w każdym nazwa figury i argumenty oddzielone spacjami.'],
            output_format: ['Dla każdego wiersza wejścia pole z dwiema cyframi po kropce albo BLAD.'],
            constraints: ['od 1 do 1000 wierszy', 'w wierszu najwyżej 6 słów', 'liczby całkowite w argumentach mieszczą się w przedziale od −1000 do 1000'],
            examples: [{ input: 'KWADRAT 3\nKOLO 2\nTROJKAT 3 4 5\nPROSTOKAT 2\nTROJKAT 1 2 10\nKOLO 2.5\nKWADRAT -4\nROMB 5', note: 'Pole koła o promieniu 2 to 4π ≈ 12.57, a trójkąt 3-4-5 ma pole 6. Dalej same błędy: za mało argumentów, trójkąt, który nie istnieje (1 + 2 < 10), argument z kropką, ujemny bok i nieznana figura.' }],
            hint: R`vector<string> a; while (ss >> s) a.push_back(s); a potem zamień każde słowo na liczbę funkcją, która sprawdza t >> x && !(t >> c) — przy błędzie od razu BLAD. Dopiero potem sprawdź liczbę argumentów i licz pole: cout << fixed << setprecision(2) << pole.`,
            tests: (r) => {
                const ILE = { KWADRAT: 1, PROSTOKAT: 2, KOLO: 1, TROJKAT: 3 };
                const pole = (f, a) => {
                    if (f === 'KWADRAT') return a[0] * a[0];
                    if (f === 'PROSTOKAT') return a[0] * a[1];
                    if (f === 'KOLO') return Math.PI * a[0] * a[0];
                    return 0.25 * Math.sqrt((a[0] + a[1] + a[2]) * (-a[0] + a[1] + a[2]) * (a[0] - a[1] + a[2]) * (a[0] + a[1] - a[2]));
                };
                const wiersz = () => {
                    for (;;) {
                        const f = r() < 0.08 ? r.pick(['ROMB', 'KULA', 'kwadrat', 'TROJKATY']) : r.pick(Object.keys(ILE));
                        let k = ILE[f] || r.int(1, 3);
                        if (r() < 0.15) k = Math.max(0, k + r.pick([-1, 1, 2]));
                        let a = losy(r, k, 1, r() < 0.5 ? 20 : 1000);
                        if (f === 'TROJKAT' && k === 3 && r() < 0.6) { const x = r.int(1, 500), y = r.int(1, 500); a = [x, y, r.int(Math.abs(x - y) + 1, x + y - 1)]; }
                        const s = a.map(String);
                        if (k && r() < 0.12) s[r.int(0, k - 1)] = r.pick(['x', '2.5', '3a', '-4', '0', '1e2', '+7', '007']);
                        const w = odstepy(r, [f, ...s], 2), t = slowaZ(w), wyn = licz(t);
                        if (wyn === 'BLAD' || wyn !== null) return w;
                    }
                };
                const licz = (t) => {
                    const [f, ...a] = t;
                    if (!ILE[f] || a.length !== ILE[f] || !a.every((s) => czyInt(s) && Number(s) > 0)) return 'BLAD';
                    const v = a.map(Number);
                    if (f === 'TROJKAT' && (v[0] + v[1] <= v[2] || v[0] + v[2] <= v[1] || v[1] + v[2] <= v[0])) return 'BLAD';
                    const p = pole(f, v);
                    return safe(p, 2) ? fx(p, 2) : null;
                };
                const gen = (n) => Array.from({ length: n }, wiersz).join('\n');
                return [gen(1000), gen(30), 'KOLO 1000\nKWADRAT 1000\nPROSTOKAT 1 1\nTROJKAT 500 501 1000\nTROJKAT 500 500 1000', 'KOLO\nKOLO 1 1\nTROJKAT 3 4'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!calk(l.length, 1, 1000)) return 'dane';
                for (const w of l) {
                    const t = slowaZ(w);
                    if (!calk(t.length, 1, 6) || !t.every((s) => /^[A-Za-z0-9+\-.]{1,12}$/.test(s) && (!/^[+-]?\d+$/.test(s) || calk(Number(s), -1000, 1000)))) return 'wiersz';
                    const [f, ...a] = t, ILE = { KWADRAT: 1, PROSTOKAT: 2, KOLO: 1, TROJKAT: 3 };
                    if (ILE[f] && a.length === ILE[f] && a.every((s) => /^[+-]?\d+$/.test(s) && Number(s) > 0)) {
                        const v = a.map(Number);
                        const p = f === 'KWADRAT' ? v[0] * v[0] : f === 'PROSTOKAT' ? v[0] * v[1] : f === 'KOLO' ? Math.PI * v[0] * v[0] : 0.25 * Math.sqrt((v[0] + v[1] + v[2]) * (-v[0] + v[1] + v[2]) * (v[0] - v[1] + v[2]) * (v[0] + v[1] - v[2]));
                        if (Number.isFinite(p) && p > 0 && !safe(p, 2)) return 'zaokraglenie';
                    }
                }
                return null;
            },
            solve: (inp) => wiersze(inp).map((w) => {
                const [f, ...a] = slowaZ(w), ILE = { KWADRAT: 1, PROSTOKAT: 2, KOLO: 1, TROJKAT: 3 };
                if (!ILE[f] || a.length !== ILE[f] || !a.every((s) => czyInt(s) && Number(s) > 0)) return 'BLAD';
                const v = a.map(Number);
                if (f === 'TROJKAT' && (v[0] + v[1] <= v[2] || v[0] + v[2] <= v[1] || v[1] + v[2] <= v[0])) return 'BLAD';
                if (f === 'KWADRAT') return fx(v[0] * v[0], 2);
                if (f === 'PROSTOKAT') return fx(v[0] * v[1], 2);
                if (f === 'KOLO') return fx(Math.PI * v[0] * v[0], 2);
                return fx(0.25 * Math.sqrt((v[0] + v[1] + v[2]) * (-v[0] + v[1] + v[2]) * (v[0] - v[1] + v[2]) * (v[0] + v[1] - v[2])), 2);
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
bool liczba(string s, long long &x) {
    stringstream t(s);
    char c;
    return t >> x && !(t >> c);
}
int main() {
    string linia;
    cout << fixed << setprecision(2);
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string f, s;
        ss >> f;
        vector<long long> a;
        bool blad = false;
        while (ss >> s) {
            long long x;
            if (liczba(s, x) && x > 0) a.push_back(x);
            else blad = true;
        }
        int k = a.size();
        if (blad) cout << "BLAD\n";
        else if (f == "KWADRAT" && k == 1) cout << (double)a[0] * a[0] << "\n";
        else if (f == "PROSTOKAT" && k == 2) cout << (double)a[0] * a[1] << "\n";
        else if (f == "KOLO" && k == 1) cout << M_PI * a[0] * a[0] << "\n";
        else if (f == "TROJKAT" && k == 3 && a[0] + a[1] > a[2] && a[0] + a[2] > a[1] && a[1] + a[2] > a[0]) {
            long long p = (a[0] + a[1] + a[2]) * (-a[0] + a[1] + a[2]) * (a[0] - a[1] + a[2]) * (a[0] + a[1] - a[2]);
            cout << 0.25 * sqrt((double)p) << "\n";
        } else cout << "BLAD\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-terminarz', krok: 7, level: 'srednie',
            title: 'Terminarz',
            short: 'DODAJ 5.03 9:30 trening pilki — data, godzina i opis ze spacjami w jednym wierszu. Datę i godzinę rozbierz zjadaczem znaków, opis weź getline-em.',
            tags: ['ss >> d >> c >> m', 'opis = reszta wiersza', 'struct z kluczem do sortowania'],
            statement: ['Każdy wiersz wejścia to polecenie dla terminarza na jeden rok (nieprzestępny): DODAJ d.m g:mm opis dopisuje wydarzenie, DZIEN d.m pyta o wydarzenia danego dnia, a NAJBLIZSZE d.m g:mm — o pierwsze wydarzenie, które zaczyna się w podanej chwili albo później. Dzień, miesiąc i godzina mogą mieć zero z przodu albo nie (5.3 i 05.03 to ten sam dzień).',
                'Na DZIEN wypisz wydarzenia tego dnia, każde w wierszu gg:mm opis, w kolejności godzin (o tej samej godzinie — w kolejności dodania), albo Brak wydarzen. Na NAJBLIZSZE wypisz dd.mm gg:mm opis albo Brak wydarzen. W wyniku dzień, miesiąc, godzina i minuty mają zawsze po dwie cyfry.',
                'Datę i godzinę wczytasz zjadaczem znaków: ss >> d >> c >> m >> g >> c >> mi, a opis — który może mieć spacje — przez getline(ss >> ws, opis). Najprościej porównywać wydarzenia jedną liczbą: minutą roku.'],
            input_format: ['Kilka wierszy z poleceniami DODAJ, DZIEN i NAJBLIZSZE.'],
            output_format: ['Wyniki poleceń DZIEN i NAJBLIZSZE.'],
            constraints: ['od 1 do 400 poleceń', 'daty są poprawne w roku nieprzestępnym, godziny od 0:00 do 23:59', 'opis ma od 1 do 40 znaków'],
            examples: [{ input: 'DODAJ 5.03 9:30 trening pilki\nDODAJ 5.3 8:00 sniadanie\nDODAJ 12.04 16:15 konkurs  informatyczny\nDZIEN 05.03\nNAJBLIZSZE 5.3 10:00\nNAJBLIZSZE 1.5 0:00', note: 'Piątego marca są dwa wydarzenia — wypisane według godzin. Po 10:00 tego dnia najbliższy jest konkurs 12 kwietnia, a po 1 maja nie ma już nic.' }],
            hint: R`int d, m, g = 0, mi = 0; char c; ss >> d >> c >> m; if (p != "DZIEN") ss >> g >> c >> mi; int klucz = dzienRoku(d, m) * 1440 + g * 60 + mi; a przy DODAJ jeszcze getline(ss >> ws, opis).`,
            tests: (r) => {
                const f = (x) => (r() < 0.5 ? pad2(x) : String(x));
                const gen = (m, nDni) => {
                    const dni = Array.from({ length: nDni }, () => { const mc = r.int(1, 12); return [r.int(1, dniWMiesiacu(mc, 2023)), mc]; });
                    const out = [];
                    for (let i = 0; i < m; i++) {
                        const [d, mc] = r.pick(dni), p = r();
                        if (p < 0.6) out.push(`DODAJ ${f(d)}.${f(mc)} ${f(r.int(0, 23))}:${pad2(r.int(0, 59))} ${tekst(r, 1, 4).slice(0, 40).trim()}`);
                        else if (p < 0.8) out.push(`DZIEN ${f(d)}.${f(mc)}`);
                        else out.push(`NAJBLIZSZE ${f(d)}.${f(mc)} ${f(r.int(0, 23))}:${pad2(r.int(0, 59))}`);
                    }
                    return out.join('\n');
                };
                return [gen(400, 80), gen(30, 3), 'DZIEN 1.1\nNAJBLIZSZE 31.12 23:59\nDODAJ 31.12 23:59 sylwester\nNAJBLIZSZE 31.12 23:59\nDZIEN 31.12', gen(150, 20)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 400) && l.every((w) => {
                    const m = w.match(/^(DODAJ|DZIEN|NAJBLIZSZE) (\d{1,2})\.(\d{1,2})(?: (\d{1,2}):(\d{2}))?(?: (\S.*))?$/);
                    if (!m || !calk(+m[3], 1, 12) || !calk(+m[2], 1, dniWMiesiacu(+m[3], 2023))) return false;
                    if ((m[1] === 'DZIEN') !== (m[4] === undefined) || (m[1] === 'DODAJ') !== (m[6] !== undefined)) return false;
                    return (m[4] === undefined || (calk(+m[4], 0, 23) && calk(+m[5], 0, 59))) && (m[6] === undefined || (m[6].length <= 40 && !m[6].endsWith(' ')));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const DNI = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
                const zd = [], out = [];
                for (const w of wiersze(inp)) {
                    const m = w.match(/^(\S+) (\d+)\.(\d+)(?: (\d+):(\d+))?(?: (\S.*))?$/), d = +m[2], mc = +m[3], g = +(m[4] || 0), mi = +(m[5] || 0);
                    const klucz = (DNI[mc - 1] + d) * 1440 + g * 60 + mi;
                    if (m[1] === 'DODAJ') { zd.push({ klucz, nr: zd.length, d, mc, g, mi, opis: m[6] }); continue; }
                    const pas = zd.filter((x) => (m[1] === 'DZIEN' ? x.d === d && x.mc === mc : x.klucz >= klucz)).sort((a, b) => a.klucz - b.klucz || a.nr - b.nr);
                    if (!pas.length) out.push('Brak wydarzen');
                    else if (m[1] === 'DZIEN') pas.forEach((x) => out.push(`${pad2(x.g)}:${pad2(x.mi)} ${x.opis}`));
                    else out.push(`${pad2(pas[0].d)}.${pad2(pas[0].mc)} ${pad2(pas[0].g)}:${pad2(pas[0].mi)} ${pas[0].opis}`);
                }
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
struct Wydarzenie {
    int klucz, nr, d, m, g, mi;
    string opis;
};
bool wczesniej(const Wydarzenie &a, const Wydarzenie &b) {
    if (a.klucz != b.klucz) return a.klucz < b.klucz;
    return a.nr < b.nr;
}
int dzienRoku(int d, int m) {
    int dni[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    for (int i = 1; i < m; i++) d += dni[i - 1];
    return d;
}
int main() {
    vector<Wydarzenie> t;
    string linia;
    cout << setfill('0');
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string p;
        int d, m, g = 0, mi = 0;
        char c;
        ss >> p >> d >> c >> m;
        if (p != "DZIEN") ss >> g >> c >> mi;
        int klucz = dzienRoku(d, m) * 1440 + g * 60 + mi;
        if (p == "DODAJ") {
            string opis;
            getline(ss >> ws, opis);
            t.push_back({klucz, (int)t.size(), d, m, g, mi, opis});
            continue;
        }
        vector<Wydarzenie> pasuje;
        for (Wydarzenie w : t) {
            if (p == "DZIEN" && w.d == d && w.m == m) pasuje.push_back(w);
            if (p == "NAJBLIZSZE" && w.klucz >= klucz) pasuje.push_back(w);
        }
        sort(pasuje.begin(), pasuje.end(), wczesniej);
        if (pasuje.empty()) {
            cout << "Brak wydarzen\n";
        } else if (p == "DZIEN") {
            for (Wydarzenie w : pasuje) cout << setw(2) << w.g << ":" << setw(2) << w.mi << " " << w.opis << "\n";
        } else {
            Wydarzenie w = pasuje[0];
            cout << setw(2) << w.d << "." << setw(2) << w.m << " " << setw(2) << w.g << ":" << setw(2) << w.mi << " " << w.opis << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'ss-opcje-programu', krok: 7, level: 'srednie',
            title: 'Opcje programu',
            short: 'kopiuj -rv --tryb=szybki plik1 plik2: flagi z jednym minusem, opcje klucz=wartość z dwoma, reszta to argumenty. Opcję rozbierz drugim strumieniem: getline(o, klucz, \'=\').',
            tags: ['rozpoznawanie po pierwszych znakach', "getline(o, klucz, '=')", 'set flag, map opcji'],
            statement: ['Każdy wiersz wejścia to polecenie, jakie wpisuje się w terminalu: najpierw nazwa programu, potem słowa. Słowo zaczynające się od dwóch minusów to opcja: --klucz=wartosc albo samo --klucz (wtedy jej wartość to tak). Słowo z jednym minusem to zestaw flag — każda litera po minusie to osobna flaga (-rv to flagi r i v). Pozostałe słowa to argumenty.',
                'Dla każdego wiersza wypisz cztery wiersze: program: nazwa; flagi: i wszystkie różne flagi w porządku alfabetycznym; opcje: i pary klucz=wartosc posortowane po kluczu (gdy klucz powtarza się, liczy się ostatnia wartość); argumenty: i argumenty w kolejności z wejścia. Gdy czegoś nie ma, zamiast listy wypisz brak.',
                'Opcję --tryb=szybki najwygodniej rozebrać drugim strumieniem: stringstream o(slowo.substr(2)); getline(o, klucz, \'=\'); a jeśli getline(o, wartosc) się nie uda — znaku = nie było i wartość to tak.'],
            input_format: ['Kilka wierszy; w każdym nazwa programu i słowa oddzielone spacjami.'],
            output_format: ['Dla każdego wiersza wejścia cztery wiersze: program, flagi, opcje i argumenty.'],
            constraints: ['od 1 do 100 wierszy, w każdym najwyżej 12 słów', 'flagi to małe litery, klucze — małe litery, wartości — małe litery, cyfry i kropki', 'argumenty składają się z małych liter, cyfr, kropek i ukośników'],
            examples: [{ input: 'kopiuj -rv --tryb=szybki zdjecia kopia -x --tryb=wolny\nlista\nsortuj --odwrotnie dane.txt -n --kolumna=2', note: 'W pierwszym wierszu opcja tryb pojawia się dwa razy — zostaje ostatnia wartość, wolny. Opcja --odwrotnie nie ma znaku =, więc ma wartość tak.' }],
            hint: R`if (s.size() > 2 && s[0] == '-' && s[1] == '-') { stringstream o(s.substr(2)); string k, w; getline(o, k, '='); if (!getline(o, w)) w = "tak"; opcje[k] = w; } else if (s[0] == '-') { for (int i = 1; i < s.size(); i++) flagi.insert(s[i]); } else argumenty.push_back(s);`,
            tests: (r) => {
                const PROG = ['kopiuj', 'lista', 'sortuj', 'kompiluj', 'szukaj', 'pakuj', 'wyslij'], KL = ['tryb', 'n', 'kolumna', 'poziom', 'format', 'odwrotnie', 'cicho', 'plik'];
                const slowo = () => {
                    const p = r();
                    if (p < 0.25) return '-' + r.word(r.int(1, 4), 'abcdnrvx');
                    if (p < 0.5) return `--${r.pick(KL)}${r() < 0.75 ? '=' + r.word(r.int(1, 6), 'abcdefghijklmnoprstuwz0123456789.') : ''}`;
                    return r.pick([() => r.pick(SLOWA), () => `${r.pick(SLOWA)}.${r.pick(['txt', 'cpp', 'jpg'])}`, () => `${r.pick(SLOWA)}/${r.pick(SLOWA)}`, () => String(r.int(0, 999))])();
                };
                const gen = (n, maxS) => Array.from({ length: n }, () => odstepy(r, [r.pick(PROG), ...Array.from({ length: r.int(0, maxS) }, slowo)], 2)).join('\n');
                return [gen(100, 11), gen(10, 4), 'lista', 'a -a -a -aa --a --a=b a'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return calk(l.length, 1, 100) && l.every((w) => {
                    const t = slowaZ(w);
                    return calk(t.length, 1, 12) && /^[a-z]+$/.test(t[0]) && t.slice(1).every((s) => /^-[a-z]{1,8}$/.test(s) || /^--[a-z]{1,10}(=[a-z0-9.]{1,10})?$/.test(s) || /^[a-z0-9.\/]{1,30}$/.test(s));
                }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => {
                const [prog, ...t] = slowaZ(w), flagi = new Set(), opcje = new Map(), arg = [];
                for (const s of t) {
                    if (s.startsWith('--')) { const [k, v] = s.slice(2).split('='); opcje.set(k, v === undefined ? 'tak' : v); } else if (s.startsWith('-')) [...s.slice(1)].forEach((c) => flagi.add(c));
                    else arg.push(s);
                }
                const lista = (a) => (a.length ? a.join(' ') : 'brak');
                return [`program: ${prog}`, `flagi: ${lista([...flagi].sort())}`, `opcje: ${lista([...opcje].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${k}=${v}`))}`, `argumenty: ${lista(arg)}`].join('\n');
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string prog, s;
        ss >> prog;
        set<char> flagi;
        map<string, string> opcje;
        vector<string> arg;
        while (ss >> s) {
            if (s.size() > 2 && s[0] == '-' && s[1] == '-') {
                stringstream o(s.substr(2));
                string k, w;
                getline(o, k, '=');
                if (!getline(o, w)) w = "tak";
                opcje[k] = w;
            } else if (s[0] == '-') {
                for (int i = 1; i < (int)s.size(); i++) flagi.insert(s[i]);
            } else {
                arg.push_back(s);
            }
        }
        cout << "program: " << prog << "\n";
        cout << "flagi:";
        if (flagi.empty()) cout << " brak";
        for (char c : flagi) cout << " " << c;
        cout << "\nopcje:";
        if (opcje.empty()) cout << " brak";
        for (auto p : opcje) cout << " " << p.first << "=" << p.second;
        cout << "\nargumenty:";
        if (arg.empty()) cout << " brak";
        for (string a : arg) cout << " " << a;
        cout << "\n";
    }
    return 0;
}`,
        },
        // ================================================================ KROK 8 · parsowanie formatów
        {
            id: 'ss-czasy-mieszane', krok: 8, level: 'latwe',
            title: 'Czasy w zapisie 1h30m',
            short: 'Czasy zapisane jak 1h30m, 45m, 90s albo 2h 5s. Pętla while (ss >> x >> jednostka): liczba kończy się na literze, a char zjada jednostkę.',
            tags: ['while (ss >> x >> j)', 'char jako jednostka', 'wynik gg:mm:ss'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy czas trwania zapisany kawałkami: liczba i jednostka h (godziny), m (minuty) albo s (sekundy), na przykład 1h30m, 45m, 90s albo 2h 5s. Kawałki mogą stać w dowolnej kolejności, powtarzać się i być oddzielone spacjami albo sklejone.',
                'Dla każdego czasu wypisz go w zapisie gg:mm:ss (minuty i sekundy zawsze dwiema cyframi, godziny co najmniej dwiema), a na końcu Razem: i sumę wszystkich czasów w tym samym zapisie.',
                'To kolejny zjadacz znaków: while (ss >> x >> j), gdzie x to liczba, a j to char. Liczba kończy się na literze, a litera trafia do j.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy czas trwania.'],
            output_format: ['n wierszy z czasami gg:mm:ss.', 'Ostatni wiersz: Razem: gg:mm:ss.'],
            constraints: ['1 ≤ n ≤ 1000', 'w każdym czasie od 1 do 6 kawałków', 'każda liczba od 0 do 1000'],
            examples: [{ input: '4\n1h30m\n90s\n2h 5s\n30m1h45m', note: '90 sekund to 00:01:30. W ostatnim wierszu jest 30 + 45 = 75 minut i godzina, czyli 02:15:00. Razem 1:30 + 0:01:30 + 2:00:05 + 2:15:00 = 05:46:35.' }],
            hint: R`long long x, s = 0; char j; while (ss >> x >> j) { if (j == 'h') s += x * 3600; else if (j == 'm') s += x * 60; else s += x; } a wypisanie: setw(2) << setfill('0') << s / 3600 << ":" << setw(2) << s / 60 % 60 << ":" << setw(2) << s % 60.`,
            tests: (r) => {
                const czas = (maxX) => Array.from({ length: r.int(1, 6) }, () => `${r.int(0, maxX)}${r.pick(['h', 'm', 's'])}`).join(r() < 0.5 ? '' : ' ');
                const gen = (n, maxX) => `${n}\n` + Array.from({ length: n }, () => czas(maxX)).join('\n');
                return [gen(1000, 1000), gen(10, 90), '3\n0s\n1000h\n59m59s', gen(100, 59)];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => /^(\d+[hms] ?)+$/.test(w) && calk((w.match(/\d+[hms]/g) || []).length, 1, 6) && w.match(/\d+/g).every((d) => calk(Number(d), 0, 1000))) ? null : 'dane';
            },
            solve: (inp) => {
                const MN = { h: 3600, m: 60, s: 1 }, f = (s) => `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`;
                const t = wiersze(inp).slice(1).map((w) => suma(w.match(/\d+[hms]/g).map((x) => Number(x.slice(0, -1)) * MN[x.slice(-1)])));
                return t.map(f).join('\n') + `\nRazem: ${f(suma(t))}`;
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
void wypisz(long long s) {
    cout << setw(2) << setfill('0') << s / 3600 << ":" << setw(2) << s / 60 % 60 << ":" << setw(2) << s % 60 << "\n";
}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    long long razem = 0;
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        long long x, s = 0;
        char j;
        while (ss >> x >> j) {
            if (j == 'h') s += x * 3600;
            else if (j == 'm') s += x * 60;
            else s += x;
        }
        razem += s;
        wypisz(s);
    }
    cout << "Razem: ";
    wypisz(razem);
    return 0;
}`,
        },
        {
            id: 'ss-ulamki', krok: 8, level: 'srednie',
            title: 'Działania na ułamkach',
            short: 'Wyrażenie 3/4 + 5/6 - 1/2 policz dokładnie i skróć wynik. Ułamek wczytasz zjadaczem kreski: ss >> a >> kreska >> b, a działanie — do char.',
            tags: ['ss >> a >> kreska >> b', 'while (ss >> op >> a >> kreska >> b)', 'skracanie przez NWD'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy wyrażenie: ułamki zapisane jako a/b, połączone znakami + i - (ze spacjami wokół znaków albo bez).',
                'Dla każdego wyrażenia wypisz jego dokładną wartość jako ułamek nieskracalny p/q. Gdy mianownik wynosi 1, wypisz samo p. Wynik ujemny ma minus przed licznikiem.',
                'Pierwszy ułamek wczytaj przez ss >> p >> kreska >> q, a potem pętlą while (ss >> op >> a >> kreska >> b) dokładaj kolejne: p/q ± a/b = (p·b ± a·q) / (q·b). Po każdym kroku skracaj przez NWD — wtedy liczby nie urosną.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy wyrażenie z ułamków.'],
            output_format: ['n wierszy z wynikami.'],
            constraints: ['1 ≤ n ≤ 1000', 'w wyrażeniu od 1 do 10 ułamków', 'liczniki od 0 do 20, mianowniki od 1 do 20'],
            examples: [{ input: '4\n3/4 + 5/6 - 1/2\n1/3-1/2\n2/4\n1/2 + 1/2', note: '3/4 + 5/6 − 1/2 = 9/12 + 10/12 − 6/12 = 13/12. 1/3 − 1/2 = −1/6. 2/4 skraca się do 1/2, a 1/2 + 1/2 to po prostu 1.' }],
            hint: R`long long p, q, a, b; char kreska, op; ss >> p >> kreska >> q; while (ss >> op >> a >> kreska >> b) { if (op == '+') p = p * b + a * q; else p = p * b - a * q; q = q * b; long long g = __gcd(llabs(p), q); p /= g; q /= g; }`,
            tests: (r) => {
                const wyr = (k) => { let s = `${r.int(0, 20)}/${r.int(1, 20)}`; const sp = r() < 0.6; for (let i = 1; i < k; i++) s += `${sp ? ' ' : ''}${r.pick(['+', '-'])}${sp ? ' ' : ''}${r.int(0, 20)}/${r.int(1, 20)}`; return s; };
                const gen = (n, a, b) => `${n}\n` + Array.from({ length: n }, () => wyr(r.int(a, b))).join('\n');
                return [gen(1000, 1, 10), gen(20, 1, 3), '3\n0/7\n20/1 - 20/1\n1/19 + 1/17 + 1/13 + 1/11 + 1/7 + 1/5 + 1/3 + 1/2 + 1/16 + 1/9', gen(100, 10, 10)];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => { const u = w.match(/\d+\/\d+/g) || []; return /^\d+\/\d+( ?[+-] ?\d+\/\d+)*$/.test(w) && calk(u.length, 1, 10) && u.every((x) => { const [a, b] = x.split('/').map(Number); return calk(a, 0, 20) && calk(b, 1, 20); }); }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => {
                const t = w.replace(/ /g, '').match(/[+-]?\d+\/\d+/g);
                let p = 0, q = 1;
                for (const x of t) {
                    const [a, b] = x.replace(/^[+-]/, '').split('/').map(Number), z = x.startsWith('-') ? -1 : 1;
                    p = p * b + z * a * q; q *= b;
                    const g = nwd(p, q); p /= g; q /= g;
                }
                return q === 1 ? String(p + 0) : `${p}/${q}`;
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
long long nwd(long long a, long long b) {
    while (b != 0) {
        long long t = a % b;
        a = b;
        b = t;
    }
    return a;
}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        long long p, q, a, b;
        char kreska, op;
        ss >> p >> kreska >> q;
        long long g = nwd(p, q);
        p /= g;
        q /= g;
        while (ss >> op >> a >> kreska >> b) {
            if (op == '+') p = p * b + a * q;
            else p = p * b - a * q;
            q = q * b;
            g = nwd(llabs(p), q);
            p /= g;
            q /= g;
        }
        if (q == 1) cout << p << "\n";
        else cout << p << "/" << q << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-szablon', krok: 8, level: 'srednie',
            title: 'Wypełnianie szablonu',
            short: 'Definicje imie=Ala, a potem tekst z dziurami {imie}. Definicję rozbierz getline-em do \'=\', a tekst — na przemian getline do \'{\' i do \'}\'.',
            tags: ["getline(ss, klucz, '=')", "getline do '{' i do '}' na przemian", 'map<string, string>'],
            statement: ['W pierwszym wierszu jest liczba k, a w kolejnych k wierszach definicje postaci klucz=wartosc (wartość to cała reszta wiersza po pierwszym znaku = i może zawierać spacje). Gdy ten sam klucz jest zdefiniowany kilka razy, liczy się ostatnia definicja. Dalej, aż do końca wejścia, stoją wiersze szablonu: zwykły tekst, w którym miejsca do wypełnienia zapisano jako {klucz}.',
                'Wypisz szablon z każdym {klucz} zastąpionym wartością tego klucza. Jeśli klucza nie zdefiniowano, wstaw w to miejsce ???.',
                'Wiersz szablonu rozbierzesz strumieniem: getline(ss, tekst, \'{\') daje tekst do najbliższej klamry, a następny getline(ss, klucz, \'}\') — nazwę klucza. Powtarzaj to na zmianę, aż strumień się skończy.'],
            input_format: ['W pierwszym wierszu liczba k.', 'W k kolejnych wierszach definicje klucz=wartosc.', 'Dalej wiersze szablonu.'],
            output_format: ['Wiersze szablonu po wypełnieniu.'],
            constraints: ['0 ≤ k ≤ 50', 'klucze to od 1 do 10 małych liter, wartości mają od 1 do 30 znaków (bez klamer)', 'od 1 do 200 wierszy szablonu, każdy ma najwyżej 100 znaków, klamry zawsze tworzą pary {klucz}'],
            examples: [{ input: '3\nimie=Ala\nmiasto=Nowy Sacz\nimie=Ola\nCzesc {imie}!\nZapraszamy do miasta {miasto} na {impreza}.\n{imie}{imie}', note: 'imie zdefiniowano dwa razy — liczy się Ola. Klucza impreza nie ma, więc w jego miejscu stoi ???. Dwie klamry mogą stać tuż obok siebie.' }],
            hint: R`definicja: getline(d, klucz, '='); getline(d, wartosc); mapa[klucz] = wartosc;. Szablon: while (getline(ss, tekst, '{')) { o << tekst; if (getline(ss, klucz, '}')) o << (mapa.count(klucz) ? mapa[klucz] : "???"); }`,
            tests: (r) => {
                const KL = ['imie', 'nazwisko', 'miasto', 'wiek', 'klasa', 'szkola', 'przedmiot', 'ocena', 'data', 'godzina'];
                const wart = () => r.pick([() => r.pick(IMIONA), () => r.pick(MIASTA), () => String(r.int(1, 99)), () => tekst(r, 1, 3).slice(0, 30).trim(), () => `${r.pick(SLOWA)}=${r.int(1, 9)}`])();
                const linia = (zn) => {
                    for (;;) {
                        let s = '';
                        while (s.length < 50) s += r() < 0.4 ? `{${r() < 0.85 ? r.pick(zn) : r.pick(['telefon', 'email', 'x'])}}` : tekst(r, 1, 3) + (r() < 0.5 ? ' ' : '');
                        s = s.slice(0, s.lastIndexOf('}') + 1 || s.length).trim() || 'koniec';
                        if (s.length <= 100) return s;
                    }
                };
                const gen = (k, n) => {
                    const zn = r.shuffle(KL).slice(0, Math.max(1, Math.min(KL.length, k)));
                    const def = Array.from({ length: k }, () => `${r.pick(zn)}=${wart()}`);
                    return [k, ...def, ...Array.from({ length: n }, () => linia(zn))].join('\n');
                };
                return [gen(50, 200), gen(4, 6), '0\n{a} i {b}', gen(10, 40), '1\nx=1\nbez klamer'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 0, 50)) return 'dane';
                const k = Number(l[0]), szab = l.slice(k + 1);
                if (!l.slice(1, k + 1).every((w) => /^[a-z]{1,10}=[^{}]{1,30}$/.test(w))) return 'definicja';
                return calk(szab.length, 1, 200) && szab.every((w) => w.length <= 100 && /^([^{}]*\{[a-z]{1,10}\})*[^{}]*$/.test(w)) ? null : 'szablon';
            },
            solve: (inp) => {
                const l = wiersze(inp), k = Number(l[0]), m = new Map();
                for (const w of l.slice(1, k + 1)) { const i = w.indexOf('='); m.set(w.slice(0, i), w.slice(i + 1)); }
                return l.slice(k + 1).map((w) => w.replace(/\{([a-z]*)\}/g, (_, x) => (m.has(x) ? m.get(x) : '???'))).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int k;
    cin >> k;
    cin.ignore();
    map<string, string> mapa;
    string linia;
    for (int i = 0; i < k; i++) {
        getline(cin, linia);
        stringstream d(linia);
        string klucz, wartosc;
        getline(d, klucz, '=');
        getline(d, wartosc);
        mapa[klucz] = wartosc;
    }
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string tekst, klucz;
        ostringstream o;
        while (getline(ss, tekst, '{')) {
            o << tekst;
            if (getline(ss, klucz, '}')) {
                if (mapa.count(klucz)) o << mapa[klucz];
                else o << "???";
            }
        }
        cout << o.str() << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-adres-pocztowy', krok: 8, level: 'srednie',
            title: 'Adres pocztowy',
            short: 'ul. Jana Pawla 12/4, 00-950 Warszawa — rozbierz adres na kod, miasto, ulicę, numer domu i mieszkania. Przecinek dzieli adres na dwie części, a ukośnik — numer.',
            tags: ["getline(ss, czesc, ',')", 'ostatnie słowo to numer', "getline(nr, dom, '/')"],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy adres w postaci: skrót (ul., al. albo pl.), nazwa ulicy (jedno albo kilka słów), numer, przecinek, kod pocztowy i miasto (też jedno albo kilka słów). Numer to numer domu, a czasem także — po ukośniku — numer mieszkania, na przykład 12/4.',
                'Dla każdego adresu wypisz kod: …, miasto: …, ulica: …, dom: …, mieszkanie: … — a gdy numeru mieszkania nie ma, mieszkanie: brak. Słowa nazwy ulicy oddzielaj pojedynczymi spacjami.',
                'Rozbierz adres w kilku krokach: getline(ss, czesc1, \',\') i getline(ss, czesc2) dzielą go na dwie części. W pierwszej części słowa czytasz przez >> — pierwsze to skrót, ostatnie to numer, a wszystko pomiędzy to ulica. Numer rozbierasz getline-em do \'/\', a w drugiej części kod to pierwsze słowo, a miasto — reszta (getline(b >> ws, miasto)).'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy jeden adres.'],
            output_format: ['n wierszy postaci kod: K, miasto: M, ulica: U, dom: D, mieszkanie: X.'],
            constraints: ['1 ≤ n ≤ 300', 'nazwa ulicy ma od 1 do 3 słów, miasto od 1 do 2 słów', 'numer domu to liczba od 1 do 300, czasem z literą, a numer mieszkania — liczba od 1 do 200'],
            examples: [{ input: '3\nul. Dluga 12/4, 00-950 Warszawa\nal.  Jana Pawla  7, 31-100 Krakow\npl. Wolnosci 3a/15,33-300 Nowy Sacz', note: 'Dodatkowe spacje w pierwszej części znikają, bo słowa czytamy przez >>. Po przecinku spacji może nie być wcale — kod i tak wczyta się przez >>.' }],
            hint: R`getline(ss, c1, ','); getline(ss, c2); stringstream a(c1); vector<string> t; while (a >> s) t.push_back(s); ulica = t[1] … t[t.size() - 2]; stringstream nr(t.back()); getline(nr, dom, '/'); if (!getline(nr, mieszkanie)) mieszkanie = "brak";`,
            tests: (r) => {
                const UL = ['Dluga', 'Krotka', 'Polna', 'Lesna', 'Szkolna', 'Kwiatowa', 'Ogrodowa', 'Jana Pawla', 'Marii Konopnickiej', 'Armii Krajowej', 'Tadeusza Kosciuszki', 'Wolnosci', 'Rynek Glowny', 'Jana Henryka Dabrowskiego'];
                const adres = () => {
                    const ul = UL[r.int(0, UL.length - 1)].split(' '), dom = `${r.int(1, 300)}${r() < 0.15 ? r.pick(['a', 'b', 'c']) : ''}`, nr = r() < 0.5 ? `${dom}/${r.int(1, 200)}` : dom;
                    const kod = `${pad2(r.int(0, 99))}-${String(r.int(0, 999)).padStart(3, '0')}`;
                    return `${odstepy(r, [r.pick(['ul.', 'al.', 'pl.']), ...ul, nr], 2)},${' '.repeat(r.int(0, 2))}${kod} ${r.pick(MIASTA)}`;
                };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, adres).join('\n');
                return [gen(300), gen(10), '1\nul. A 1, 00-000 B'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 300);
                return l && l.every((w) => {
                    const m = w.match(/^(ul\.|al\.|pl\.)((?: +[A-Za-z]+){1,3}) +(\d{1,3}[a-c]?)(\/\d{1,3})?, {0,2}(\d\d-\d\d\d) ([A-Za-z]+(?: [A-Za-z]+)?)$/);
                    return m && calk(parseInt(m[3], 10), 1, 300) && (!m[4] || calk(Number(m[4].slice(1)), 1, 200));
                }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => {
                const i = w.indexOf(','), t = slowaZ(w.slice(0, i)), b = w.slice(i + 1).trim(), j = b.indexOf(' ');
                const [dom, mieszkanie = 'brak'] = t[t.length - 1].split('/');
                return `kod: ${b.slice(0, j)}, miasto: ${b.slice(j + 1).trim()}, ulica: ${t.slice(1, -1).join(' ')}, dom: ${dom}, mieszkanie: ${mieszkanie}`;
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    cin.ignore();
    for (int i = 0; i < n; i++) {
        string linia, c1, c2, s;
        getline(cin, linia);
        stringstream ss(linia);
        getline(ss, c1, ',');
        getline(ss, c2);
        stringstream a(c1);
        vector<string> t;
        while (a >> s) t.push_back(s);
        string ulica;
        for (int j = 1; j + 1 < (int)t.size(); j++) {
            if (j > 1) ulica += " ";
            ulica += t[j];
        }
        stringstream nr(t.back());
        string dom, mieszkanie;
        getline(nr, dom, '/');
        if (!getline(nr, mieszkanie)) mieszkanie = "brak";
        stringstream b(c2);
        string kod, miasto;
        b >> kod;
        getline(b >> ws, miasto);
        cout << "kod: " << kod << ", miasto: " << miasto << ", ulica: " << ulica << ", dom: " << dom << ", mieszkanie: " << mieszkanie << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-punkty-w-roznych-formatach', krok: 8, level: 'srednie',
            title: 'Punkty w różnych zapisach',
            short: 'Ten sam punkt raz zapisano (3,4), raz 3 4, raz x=3,y=4, a raz [3;4]. Podejrzyj pierwszy znak (peek) i wybierz, ile znaków zjeść.',
            tags: ['ss.peek()', 'zjadacz znaków char', 'jeden format na wyjściu'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy punkt o współrzędnych całkowitych zapisany na jeden z czterech sposobów: (x,y) — także ze spacjami, na przykład ( 3 , 4 ) — albo x y, albo x=3,y=4 (też ze spacjami: x = 3, y = 4), albo [x;y].',
                'Dla każdego punktu wypisz go w jednym, porządnym zapisie (x, y). Na końcu wypisz Najdalej: i punkt najdalej od początku układu współrzędnych (przy remisie — wcześniejszy).',
                'Zajrzyj do strumienia bez czytania: ss >> ws; char p = ss.peek(); powie, jak zaczyna się zapis. Nawias okrągły i kwadratowy zjesz zmienną char (ss >> c >> x >> c >> y), a zapis x=3,y=4 — kilkoma (ss >> c >> c >> x >> c >> c >> c >> y). Pamiętaj, że >> do char też przeskakuje spacje.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy punkt w jednym z czterech zapisów.'],
            output_format: ['n wierszy postaci (x, y).', 'Ostatni wiersz: Najdalej: (x, y).'],
            constraints: ['1 ≤ n ≤ 1000', '−1000 ≤ x, y ≤ 1000'],
            examples: [{ input: '4\n(3,4)\n-5 0\nx = 1, y = -1\n[ 0;5 ]', note: 'Punkty (3, 4), (−5, 0) i (0, 5) są tak samo daleko od początku układu (odległość 5) — wygrywa pierwszy z nich.' }],
            hint: R`ss >> ws; char p = ss.peek(); if (p == '(' || p == '[') ss >> c >> x >> c >> y; else if (p == 'x') ss >> c >> c >> x >> c >> c >> c >> y; else ss >> x >> y;`,
            tests: (r) => {
                const pkt = (lo, hi) => {
                    const x = r.int(lo, hi), y = r.int(lo, hi), s = () => ' '.repeat(r() < 0.6 ? 0 : r.int(1, 2));
                    return r.pick([() => `(${s()}${x}${s()},${s()}${y}${s()})`, () => `${x}${' '.repeat(r.int(1, 3))}${y}`, () => `x${s()}=${s()}${x}${s()},${s()}y${s()}=${s()}${y}`, () => `[${s()}${x}${s()};${s()}${y}${s()}]`])();
                };
                const gen = (n, lo, hi) => `${n}\n` + Array.from({ length: n }, () => pkt(lo, hi)).join('\n');
                return [gen(1000, -1000, 1000), gen(12, -5, 5), '2\n(1000,-1000)\nx=-1000,y=1000', '1\n0 0'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => {
                    const ok = /^\( *-?\d+ *, *-?\d+ *\)$/.test(w) || /^-?\d+ +-?\d+$/.test(w) || /^x *= *-?\d+ *, *y *= *-?\d+$/.test(w) || /^\[ *-?\d+ *; *-?\d+ *\]$/.test(w);
                    return ok && w.match(/-?\d+/g).every((d) => calk(Number(d), -1000, 1000));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const p = wiersze(inp).slice(1).map((w) => w.match(/-?\d+/g).map(Number));
                let best = p[0];
                for (const q of p) if (q[0] * q[0] + q[1] * q[1] > best[0] * best[0] + best[1] * best[1]) best = q;
                return [...p.map((q) => `(${q[0]}, ${q[1]})`), `Najdalej: (${best[0]}, ${best[1]})`].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    cin.ignore();
    long long bx = 0, by = 0, rekord = -1;
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        long long x, y;
        char c;
        ss >> ws;
        char p = ss.peek();
        if (p == '(' || p == '[') ss >> c >> x >> c >> y;
        else if (p == 'x') ss >> c >> c >> x >> c >> c >> c >> y;
        else ss >> x >> y;
        cout << "(" << x << ", " << y << ")\n";
        if (x * x + y * y > rekord) {
            rekord = x * x + y * y;
            bx = x;
            by = y;
        }
    }
    cout << "Najdalej: (" << bx << ", " << by << ")\n";
    return 0;
}`,
        },
        {
            id: 'ss-zdania-i-slowa', krok: 8, level: 'srednie',
            title: 'Zdania i słowa',
            short: 'Tekst na kilka wierszy, a zdania kończą się kropką, wykrzyknikiem albo pytajnikiem — także w środku wiersza. Sklej wiersze, zamień ! i ? na kropki i tnij getline-em do \'.\'.',
            tags: ['sklejanie wierszy', "getline(ss, zdanie, '.')", 'puste kawałki pomijamy'],
            statement: ['Wejście to tekst na kilka wierszy. Tekst składa się ze zdań, a każde zdanie kończy się kropką, wykrzyknikiem albo pytajnikiem (czasem kilkoma naraz, jak ... albo ?!). Zdanie może zaczynać się w jednym wierszu, a kończyć w następnym. Słowa oddzielają spacje i końce wierszy, a przecinek przyklejony do słowa jest jego częścią.',
                'Wypisz Zdan: k, potem dla każdego zdania wiersz Zdanie i: w — ile słów ma i-te zdanie — a na końcu Najdluzsze: i numer zdania z największą liczbą słów (przy remisie — wcześniejszego).',
                'Sklej wszystkie wiersze w jeden napis (dokładając spację za każdym wierszem), zamień wykrzykniki i pytajniki na kropki, a potem tnij getline(ss, zdanie, \'.\'). Kawałek bez słów — na przykład między kropkami w ... — nie jest zdaniem.'],
            input_format: ['Kilka wierszy tekstu.'],
            output_format: ['Zdan: k', 'k wierszy Zdanie i: w', 'Najdluzsze: i'],
            constraints: ['od 1 do 200 wierszy po najwyżej 200 znaków', 'od 1 do 500 zdań', 'tekst kończy się znakiem końca zdania, a kropki, wykrzykniki i pytajniki stoją tylko na końcach zdań'],
            examples: [{ input: 'Ala ma kota. A kot ma\nAle! Czy to prawda?! Tak...\nKoniec.', note: 'Drugie zdanie, A kot ma Ale, zaczyna się w pierwszym wierszu, a kończy w drugim. Zdania: 3, 4, 3, 1 i 1 słowo — najdłuższe jest drugie.' }],
            hint: R`string tekst, linia; while (getline(cin, linia)) tekst += linia + " "; for (char &c : tekst) if (c == '!' || c == '?') c = '.'; stringstream ss(tekst); while (getline(ss, zdanie, '.')) { stringstream z(zdanie); int w = 0; while (z >> s) w++; if (w > 0) … }`,
            tests: (r) => {
                const gen = (nZd, maxSl, szer) => {
                    const zd = Array.from({ length: nZd }, () => {
                        const t = Array.from({ length: r.int(1, maxSl) }, () => r.pick(SLOWA) + (r() < 0.1 ? ',' : ''));
                        t[0] = t[0][0].toUpperCase() + t[0].slice(1);
                        t[t.length - 1] = t[t.length - 1].replace(/,$/, '') + r.pick(['.', '.', '.', '!', '?', '...', '?!']);
                        return t.join(' ');
                    });
                    const sl = zd.join(' ').split(' '), w = [];
                    let cur = '';
                    for (const x of sl) { if (cur && cur.length + 1 + x.length > szer) { w.push(cur); cur = x; } else cur = cur ? `${cur} ${x}` : x; }
                    w.push(cur);
                    return w.join('\n');
                };
                return [gen(500, 12, 190), gen(8, 6, 40), 'Hej!', gen(60, 20, 70), 'A. B. C... D?! E'.replace(' E', ' E.')];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!calk(l.length, 1, 200) || !l.every((w) => w.length <= 200 && /^[A-Za-z0-9 ,.!?]*$/.test(w)) || !/[.!?]$/.test(inp)) return 'dane';
                const z = inp.replace(/\n/g, ' ').split(/[.!?]/).filter((x) => slowaZ(x).length);
                return calk(z.length, 1, 500) ? null : 'zdania';
            },
            solve: (inp) => {
                const z = inp.replace(/\n/g, ' ').split(/[.!?]/).map((x) => slowaZ(x).length).filter((x) => x > 0);
                let best = 0;
                z.forEach((x, i) => { if (x > z[best]) best = i; });
                return [`Zdan: ${z.length}`, ...z.map((x, i) => `Zdanie ${i + 1}: ${x}`), `Najdluzsze: ${best + 1}`].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string tekst, linia;
    while (getline(cin, linia)) tekst += linia + " ";
    for (char &c : tekst) {
        if (c == '!' || c == '?') c = '.';
    }
    stringstream ss(tekst);
    string zdanie, s;
    vector<int> slowa;
    while (getline(ss, zdanie, '.')) {
        stringstream z(zdanie);
        int w = 0;
        while (z >> s) w++;
        if (w > 0) slowa.push_back(w);
    }
    cout << "Zdan: " << slowa.size() << "\n";
    int best = 0;
    for (int i = 0; i < (int)slowa.size(); i++) {
        cout << "Zdanie " << i + 1 << ": " << slowa[i] << "\n";
        if (slowa[i] > slowa[best]) best = i;
    }
    cout << "Najdluzsze: " << best + 1 << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-wywolania-funkcji', krok: 8, level: 'trudne',
            title: 'Zagnieżdżone wywołania funkcji',
            short: 'suma(1, max(2, 3), abs(-4)) — argumentem funkcji może być inna funkcja. Rekurencja na strumieniu: podejrzyj znak, wczytaj liczbę albo nazwę i nawias, a argumenty policz tą samą funkcją.',
            tags: ['rekurencja na strumieniu', 'stringstream & — przez referencję', 'peek i get'],
            statement: ['W pierwszym wierszu jest liczba n, a w każdym z kolejnych n wierszy wyrażenie: liczba całkowita albo wywołanie funkcji — nazwa, nawias, argumenty oddzielone przecinkami i nawias zamykający. Argumentami mogą być liczby albo kolejne wywołania. Funkcje to suma (suma argumentów), max, min, abs (wartość bezwzględna jednego argumentu) i roznica (pierwszy argument minus drugi). Między elementami mogą stać spacje.',
                'Dla każdego wyrażenia wypisz jego wartość.',
                'Napisz funkcję long long licz(stringstream &in), która czyta jedno wyrażenie: jeśli następny znak (in.peek() po in >> ws) to cyfra albo minus — wczytuje liczbę; w przeciwnym razie zbiera litery nazwy (in.get()), zjada nawias, a potem w pętli woła samą siebie po kolejne argumenty, zjadając przecinki, aż trafi na nawias zamykający. Strumień musi być przekazany przez referencję — strumieni nie da się kopiować.'],
            input_format: ['W pierwszym wierszu liczba n.', 'W każdym z n kolejnych wierszy jedno wyrażenie.'],
            output_format: ['n wierszy z wartościami wyrażeń.'],
            constraints: ['1 ≤ n ≤ 200', 'wyrażenie ma najwyżej 300 znaków', 'liczby w wyrażeniach od −100 do 100, każda funkcja ma co najmniej jeden argument'],
            examples: [{ input: '4\nsuma(1, max(2,3), 4)\nabs(roznica(2, 10))\nmin( suma(1,1) , 3 , max(-5, -7))\n42', note: 'suma(1, 3, 4) = 8. roznica(2, 10) = −8, a abs zamienia to na 8. W trzecim wyrażeniu min(2, 3, −5) = −5. Sama liczba to też wyrażenie.' }],
            hint: R`long long licz(stringstream &in) { in >> ws; char p = in.peek(); if (isdigit(p) || p == '-') { long long x; in >> x; return x; } string nazwa; while (isalpha(in.peek())) nazwa += (char)in.get(); char c; in >> c; vector<long long> a; do { a.push_back(licz(in)); in >> c; } while (c == ','); … }`,
            tests: (r) => {
                const FN = ['suma', 'max', 'min', 'abs', 'roznica'];
                const sp = () => (r() < 0.6 ? '' : ' '.repeat(r.int(1, 2)));
                const wyr = (d) => {
                    if (d === 0 || r() < 0.3) return String(r.int(-100, 100));
                    const f = r.pick(FN), k = f === 'abs' ? 1 : f === 'roznica' ? 2 : r.int(1, 4);
                    return `${f}(${sp()}${Array.from({ length: k }, () => wyr(d - 1)).join(`${sp()},${sp()}`)}${sp()})`;
                };
                const jedno = (d) => { for (;;) { const s = wyr(d); if (s.length <= 300) return s; } };
                const gen = (n, d) => `${n}\n` + Array.from({ length: n }, () => jedno(d)).join('\n');
                return [gen(200, 4), gen(10, 2), '3\n-100\nabs(-100)\nroznica(roznica(roznica(1,2),3),4)', gen(50, 6)];
            },
            check: (inp) => {
                const l = zN(inp, 1, 200);
                if (!l) return 'dane';
                for (const w of l) {
                    if (w.length > 300) return 'dlugosc';
                    try { const p = parsujWyr(w); if (p.i !== w.length) return 'skladnia'; } catch (e) { return 'skladnia'; }
                }
                return null;
            },
            solve: (inp) => wiersze(inp).slice(1).map((w) => String(parsujWyr(w).v)).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
long long licz(stringstream &in) {
    in >> ws;
    char p = in.peek();
    if (isdigit(p) || p == '-') {
        long long x;
        in >> x;
        return x;
    }
    string nazwa;
    while (isalpha(in.peek())) nazwa += (char)in.get();
    char c;
    in >> c;
    vector<long long> a;
    do {
        a.push_back(licz(in));
        in >> c;
    } while (c == ',');
    if (nazwa == "suma") {
        long long s = 0;
        for (long long x : a) s += x;
        return s;
    }
    if (nazwa == "max") return *max_element(a.begin(), a.end());
    if (nazwa == "min") return *min_element(a.begin(), a.end());
    if (nazwa == "abs") return llabs(a[0]);
    return a[0] - a[1];
}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        cout << licz(ss) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-wielomian-w-punkcie', krok: 8, level: 'trudne',
            title: 'Wielomian w punkcie',
            short: 'Wielomian zapisany jak w zeszycie: 3x^2 - 2x + 5. Rozbij go na wyrazy, z każdego wyciągnij współczynnik i potęgę, a potem policz wartość dla podanych x.',
            tags: ["getline(ss, wyraz, '+')", 'współczynnik 1 i −1 domyślnie', 'potęga z x^k'],
            statement: ['W pierwszym wierszu wejścia jest wielomian zapisany tak, jak w zeszycie: wyrazy postaci współczynnik x^potęga połączone znakami + i -, na przykład 3x^2 - 2x + 5 albo -x^3+x. Współczynnik 1 się pomija (x^2 to 1·x², a -x to −1·x), przy potędze 1 pisze się samo x, a wyraz wolny to sama liczba. Wokół znaków + i - mogą stać spacje.',
                'W drugim wierszu jest liczba k, a po niej k liczb całkowitych. Dla każdej z nich wypisz W(x) = wartość, czyli wartość wielomianu w tym punkcie.',
                'Sprytny sposób: usuń spacje i przed każdym minusem (oprócz minusa na samym początku) wstaw plus — wtedy 3x^2-2x+5 zmienia się w 3x^2+-2x+5 i wystarczy getline(ss, wyraz, \'+\'). W każdym wyrazie znajdź x: tekst przed nim to współczynnik (pusty to 1, a sam minus to −1), a tekst po ^ to potęga.'],
            input_format: ['W pierwszym wierszu wielomian.', 'W drugim wierszu liczba k i k liczb całkowitych.'],
            output_format: ['k wierszy postaci W(x) = wartość.'],
            constraints: ['wielomian ma od 1 do 12 wyrazów, współczynniki od −1000 do 1000 (różne od zera), potęgi od 0 do 10', '1 ≤ k ≤ 21', '−10 ≤ każde x ≤ 10'],
            examples: [{ input: '3x^2 - 2x + 5\n3 0 1 -2', note: 'W(0) = 5, W(1) = 3 − 2 + 5 = 6, W(−2) = 12 + 4 + 5 = 21.' },
                { input: '-x^3+x\n2 2 -1', note: 'Pierwszy wyraz ma współczynnik −1, a drugi 1: W(2) = −8 + 2 = −6, W(−1) = 1 − 1 = 0.' }],
            hint: R`for (char c : w) { if (c == ' ') continue; if (c == '-' && !t.empty()) t += '+'; t += c; } stringstream ss(t); while (getline(ss, wyraz, '+')) { if (wyraz == "") continue; size_t p = wyraz.find('x'); … }`,
            tests: (r) => {
                const wielomian = (k, maxE) => {
                    let s = '';
                    for (let i = 0; i < k; i++) {
                        const c = r.int(1, r() < 0.3 ? 1 : 1000) * (r() < 0.4 ? -1 : 1), e = r.int(0, maxE);
                        const sp = r() < 0.5 ? ' ' : '';
                        const znak = c < 0 ? '-' : '+', a = Math.abs(c);
                        const wyraz = e === 0 ? String(a) : `${a === 1 ? '' : a}x${e === 1 ? '' : '^' + e}`;
                        s += i === 0 ? (c < 0 ? '-' : '') + wyraz : `${sp}${znak}${sp}${wyraz}`;
                    }
                    return s;
                };
                const xs = (k) => `${k} ${losy(r, k, -10, 10).join(' ')}`;
                return [`${wielomian(12, 10)}\n21 ${Array.from({ length: 21 }, (_, i) => i - 10).join(' ')}`, `${wielomian(3, 3)}\n${xs(5)}`, `${wielomian(1, 0)}\n${xs(3)}`,
                    'x\n3 -10 0 10', '-x^10 - x^10 + 1000x^10\n2 10 -10', `${wielomian(8, 6)}\n${xs(21)}`];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (l.length !== 2) return 'dane';
                const w = l[0].replace(/ /g, '');
                if (!/^-?(\d*x(\^\d+)?|\d+)([+-](\d*x(\^\d+)?|\d+))*$/.test(w)) return 'wielomian';
                const t = wyrazy(w);
                if (!calk(t.length, 1, 12) || !t.every(([c, e]) => c !== 0 && calk(c, -1000, 1000) && calk(e, 0, 10))) return 'wyraz';
                const x = slowaZ(l[1]).map(Number);
                return calk(x[0], 1, 21) && x.length === x[0] + 1 && x.slice(1).every((v) => calk(v, -10, 10)) ? null : 'punkty';
            },
            solve: (inp) => {
                const l = wiersze(inp), t = wyrazy(l[0].replace(/ /g, ''));
                return slowaZ(l[1]).slice(1).map(Number).map((x) => `W(${x}) = ${suma(t.map(([c, e]) => c * x ** e)) + 0}`).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string w, t;
    getline(cin, w);
    for (char c : w) {
        if (c == ' ') continue;
        if (c == '-' && !t.empty()) t += '+';
        t += c;
    }
    vector<long long> wsp;
    vector<int> pot;
    stringstream ss(t);
    string wyraz;
    while (getline(ss, wyraz, '+')) {
        if (wyraz == "") continue;
        size_t p = wyraz.find('x');
        if (p == string::npos) {
            wsp.push_back(stoll(wyraz));
            pot.push_back(0);
            continue;
        }
        string a = wyraz.substr(0, p);
        long long c;
        if (a == "") c = 1;
        else if (a == "-") c = -1;
        else c = stoll(a);
        int e = 1;
        if (p + 1 < wyraz.size()) e = stoi(wyraz.substr(p + 2));
        wsp.push_back(c);
        pot.push_back(e);
    }
    int k;
    cin >> k;
    for (int i = 0; i < k; i++) {
        long long x, wynik = 0;
        cin >> x;
        for (int j = 0; j < (int)wsp.size(); j++) {
            long long s = wsp[j];
            for (int q = 0; q < pot[j]; q++) s *= x;
            wynik += s;
        }
        cout << "W(" << x << ") = " << wynik << "\n";
    }
    return 0;
}`,
        },
    ];
};
