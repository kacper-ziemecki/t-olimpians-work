// Stringstream — baza zadań na koniec lekcji: 10 łatwych (strumień w prostych przebraniach: temperatury tygodnia, głosowanie,
// wyniki siatkówki, czasy okrążeń, pole wielokąta, faktura z kilkoma stawkami VAT, kolory #RRGGBB i rgb(), zegar 12- i 24-godzinny,
// numery telefonów, zamówienia pizzy), 10 średnich (formaty z prawdziwego życia: numery wersji, zawijanie tekstu, skrócone liczby 1.5k,
// daty w różnych zapisach, adresy URL, podsieci IP, sortowanie naturalne, formularz, CSV na JSON, dzielenie rachunku) i 8 trudnych
// (równanie liniowe, liczby zapisane słowami, tabela przestawna, makra, pochodna wielomianu, masa cząsteczkowa, przeliczanie jednostek)
// — a na koniec wielki finał: zapytania do tabeli w stylu SQL.
// Pola short i tags trafiają na kartę zadania w lekcji, reszta — do sprawdzarki.
module.exports = (h) => {
    const { fx, safe } = h;
    const P = require('./stringstream-pomoc');
    const { slowaZ, wiersze, odstepy, losy, calk, IMIONA, NAZWISKA, PRODUKTY, MIASTA, SLOWA, MIESIACE, pad2, losData, czyPoprawnaData, numerDnia, slownie, WARTOSC_SLOWA } = P;
    const R = String.raw;
    const suma = (a) => a.reduce((x, y) => x + y, 0);
    const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
    const czyN = (l0, lo, hi) => /^\d+$/.test(l0) && calk(Number(l0), lo, hi);
    const zN = (inp, lo, hi) => { const l = wiersze(inp); return czyN(l[0], lo, hi) && l.length === Number(l[0]) + 1 ? l.slice(1) : null; };
    // Kwota w groszach jako złote.grosze (z minusem dla ujemnych).
    const zl = (g) => `${g < 0 ? '-' : ''}${Math.floor(Math.abs(g) / 100)}.${pad2(Math.abs(g) % 100)}`;
    // Czas w setnych sekundy jako m:ss.cc.
    const czasOkr = (t) => `${Math.floor(t / 6000)}:${pad2(Math.floor(t / 100) % 60)}.${pad2(t % 100)}`;
    const DNI_TYG = ['poniedzialek', 'wtorek', 'sroda', 'czwartek', 'piatek', 'sobota', 'niedziela'];
    const DRUZYNY = ['Polska', 'Brazylia', 'Wlochy', 'Serbia', 'Francja', 'Japonia', 'USA', 'Niemcy', 'Kanada', 'Argentyna', 'Slowenia',
        'Kuba', 'Iran', 'Chiny', 'Turcja', 'Holandia', 'Belgia', 'Bulgaria', 'Czechy', 'Ukraina'];
    const PIZZE = ['margherita', 'pepperoni', 'hawajska', 'capricciosa', 'funghi', 'wiejska', 'diavola', 'salami', 'prosciutto', 'tonno',
        'marinara', 'calzone', 'napoletana', 'bianca', 'kebab', 'meksykanska', 'grecka', 'farmerska', 'wegetarianska', 'serowa', 'boczkowa', 'szpinakowa'];

    // ---------------------------------------------------------------- pomocniki zadań trudnych
    // Równanie liniowe: czy strona (bez spacji) pasuje do gramatyki z zadania (liczby 0–1000, nawiasy do głębokości 3).
    function czyStronaRown(s) {
        let i = 0, ok = true;
        const czytajLiczbe = () => {
            let j = i;
            while (j < s.length && s[j] >= '0' && s[j] <= '9') j++;
            if (j === i) return false;
            const t = s.slice(i, j);
            if ((t.length > 1 && t[0] === '0') || Number(t) > 1000) ok = false;
            i = j;
            return true;
        };
        const czytajWyraz = (gl) => {
            const bylaLiczba = czytajLiczbe();
            if (s[i] === 'x') { i++; return true; }
            if (s[i] === '(') {
                i++;
                if (gl >= 3 || !czytajSume(gl + 1) || s[i] !== ')') return false;
                i++;
                return true;
            }
            return bylaLiczba;
        };
        const czytajSume = (gl) => {
            if (s[i] === '+' || s[i] === '-') i++;
            if (!czytajWyraz(gl)) return false;
            while (s[i] === '+' || s[i] === '-') { i++; if (!czytajWyraz(gl)) return false; }
            return true;
        };
        return czytajSume(0) && i === s.length && ok;
    }
    // Równanie liniowe: [współczynnik przy x, wyraz wolny] strony bez spacji — dokładnie tak jak rekurencja z peek/get w C++.
    function wspStrony(s) {
        let i = 0;
        const acc = [0, 0];
        const czytaj = (mn) => {
            while (i < s.length && s[i] !== ')') {
                let znak = 1, k = 1;
                if (s[i] === '+' || s[i] === '-') { if (s[i] === '-') znak = -1; i++; }
                if (s[i] >= '0' && s[i] <= '9') {
                    let j = i;
                    while (j < s.length && s[j] >= '0' && s[j] <= '9') j++;
                    k = Number(s.slice(i, j));
                    i = j;
                }
                const m = mn * znak * k;
                if (s[i] === 'x') { i++; acc[0] += m; }
                else if (s[i] === '(') { i++; czytaj(m); i++; }
                else acc[1] += m;
            }
        };
        czytaj(1);
        return acc;
    }

    // Liczby słowami: wartość działania albo null, gdy liczby nie są zapisane kanonicznie albo wychodzą poza zakres.
    const OPERATORY_SL = ['plus', 'minus', 'razy'];
    const SLOWA_TYS = ['tysiac', 'tysiace', 'tysiecy'];
    function dzialanieSlowami(w) {
        const grupy = [[]], ops = [];
        for (const s of slowaZ(w)) {
            if (OPERATORY_SL.includes(s)) { ops.push(s); grupy.push([]); } else grupy[grupy.length - 1].push(s);
        }
        const wart = [];
        for (const g of grupy) {
            if (!g.length) return null;
            let liczba = 0, grupa = 0;
            for (const s of g) {
                if (SLOWA_TYS.includes(s)) { liczba += (grupa === 0 ? 1 : grupa) * 1000; grupa = 0; }
                else if (WARTOSC_SLOWA.has(s)) grupa += WARTOSC_SLOWA.get(s);
                else return null;
            }
            const v = liczba + grupa;
            if (v > 999999 || slownie(v) !== g.join(' ')) return null;
            wart.push(v);
        }
        let wynik = 0, iloczyn = wart[0];
        for (let i = 0; i < ops.length; i++) {
            if (ops[i] === 'razy') { iloczyn *= wart[i + 1]; if (Math.abs(iloczyn) > 999999) return null; }
            else { wynik += iloczyn; iloczyn = (ops[i] === 'plus' ? 1 : -1) * wart[i + 1]; }
        }
        wynik += iloczyn;
        return Math.abs(wynik) <= 999999 ? { wynik, ile: wart.length } : null;
    }

    // Makra: rozwinięcie słów tekstu (makro nie rozwija się wewnątrz siebie) albo null, gdy wyszłoby więcej niż limit słów.
    function rozwinMakra(slowa, makra, limit) {
        const wynik = [], aktywne = new Set();
        const rozwin = (s) => {
            if (wynik.length > limit) return;
            if (!makra.has(s) || aktywne.has(s)) { wynik.push(s); return; }
            aktywne.add(s);
            for (const t of slowaZ(makra.get(s))) rozwin(t);
            aktywne.delete(s);
        };
        slowa.forEach(rozwin);
        return wynik.length > limit ? null : wynik;
    }

    // Pochodna: wyrazy wielomianu „3x^2 + 2x - 7” jako pary [współczynnik ze znakiem, wykładnik] albo null przy złym zapisie.
    function wyrazyWielomianu(s) {
        const cz = s.split(' ');
        if (cz.length % 2 === 0 || cz.length > 19) return null;
        const wynik = [];
        for (let i = 0; i < cz.length; i += 2) {
            let znak = 1, w = cz[i];
            if (i === 0) { if (w[0] === '-') { znak = -1; w = w.slice(1); } }
            else if (cz[i - 1] === '-') znak = -1;
            else if (cz[i - 1] !== '+') return null;
            const m = /^([1-9]\d{0,3})?(x(?:\^([2-9]|1\d|20))?)?$/.exec(w);
            if (!m || (!m[1] && !m[2])) return null;
            const a = m[1] ? Number(m[1]) : 1;
            if (a > 1000) return null;
            wynik.push([znak * a, m[2] ? (m[3] ? Number(m[3]) : 1) : 0]);
        }
        return wynik;
    }

    // Masa cząsteczkowa: masy atomowe w tysięcznych (H 1.008 …).
    const PIERWIASTKI = [['H', 1008], ['He', 4003], ['Li', 6941], ['Be', 9012], ['B', 10811], ['C', 12011], ['N', 14007], ['O', 15999],
        ['F', 18998], ['Ne', 20180], ['Na', 22990], ['Mg', 24305], ['Al', 26982], ['Si', 28086], ['P', 30974], ['S', 32065], ['Cl', 35453],
        ['Ar', 39948], ['K', 39098], ['Ca', 40078], ['Cr', 51996], ['Mn', 54938], ['Fe', 55845], ['Co', 58933], ['Ni', 58693], ['Cu', 63546],
        ['Zn', 65380], ['Br', 79904], ['Ag', 107868], ['Sn', 118710], ['I', 126904], ['Ba', 137327], ['Au', 196967], ['Hg', 200590],
        ['Pb', 207200], ['U', 238029]];
    const masaTxt = (m) => `${Math.floor(m / 1000)}.${String(m % 1000).padStart(3, '0')}`;
    // Rozbiór wzoru: { atomy, masa (w tysięcznych), nieznany (pierwszy nieznany symbol albo null) } albo null przy złym zapisie.
    function wzorChem(s, masy) {
        let i = 0, nieznany = null;
        const grupa = (gl) => {
            let atomy = 0, masa = 0, czesci = 0;
            while (i < s.length && s[i] !== ')' && s[i] !== ']') {
                let a, m;
                const c = s[i++];
                if (c === '(' || c === '[') {
                    if (gl >= 5) return null;
                    const g = grupa(gl + 1);
                    if (!g || s[i] !== (c === '(' ? ')' : ']')) return null;
                    i++;
                    a = g.atomy; m = g.masa;
                } else if (c >= 'A' && c <= 'Z') {
                    let sym = c;
                    if (i < s.length && s[i] >= 'a' && s[i] <= 'z') sym += s[i++];
                    a = 1;
                    if (masy.has(sym)) m = masy.get(sym);
                    else { m = 0; if (nieznany === null) nieznany = sym; }
                } else return null;
                let k = 1;
                const t = /^[1-9]\d?/.exec(s.slice(i));
                if (t) { k = Number(t[0]); i += t[0].length; }
                atomy += a * k; masa += m * k; czesci++;
            }
            return czesci ? { atomy, masa } : null;
        };
        const g = grupa(0);
        if (!g || i !== s.length) return null;
        return { atomy: g.atomy, masa: g.masa, nieznany };
    }

    // Jednostki: z przeliczników [a, A, b, B] funkcja (A, B) → ile B ma jedno A (BFS od A, mnożenie wzdłuż drogi) albo null.
    function grafJednostek(fakty) {
        const sas = new Map();
        const dodaj = (u, v, w) => { if (!sas.has(u)) sas.set(u, []); sas.get(u).push([v, w]); };
        for (const [a, A, b, B] of fakty) { dodaj(A, B, b / a); dodaj(B, A, a / b); }
        return (A, B) => {
            if (!sas.has(A) || !sas.has(B)) return null;
            const wsp = new Map([[A, 1]]), kol = [A];
            for (let i = 0; i < kol.length; i++) {
                for (const [v, w] of sas.get(kol[i])) if (!wsp.has(v)) { wsp.set(v, wsp.get(kol[i]) * w); kol.push(v); }
            }
            return wsp.has(B) ? wsp.get(B) : null;
        };
    }
    const LICZBA_J = '((?:0|[1-9]\\d{0,5})(?:\\.\\d{1,6})?)';
    const RE_FAKT = new RegExp(`^${LICZBA_J} ([a-z]+) = ${LICZBA_J} ([a-z]+)$`);
    const RE_PYT = new RegExp(`^${LICZBA_J} ([a-z]+) = \\? ([a-z]+)$`);

    // Finał: zapytania w stylu SQL.
    const KLUCZOWE = new Set(['SELECT', 'WHERE', 'AND', 'ORDER', 'BY', 'DESC']);
    const czyKanon = (v) => /^-?(0|[1-9]\d*)$/.test(v) && v !== '-0';
    const WAR_SQL = '[a-z_]+ (?:=|!=|<|>|<=|>=) -?[A-Za-z0-9_]+';
    const RE_SQL = new RegExp(`^SELECT (\\*|COUNT\\(\\*\\)|SUM\\([a-z_]+\\)|[a-z_]+(?:, ?[a-z_]+)*)((?: WHERE ${WAR_SQL}(?: AND ${WAR_SQL})*)?)(?: ORDER BY ([a-z_]+)( DESC)?)?$`);
    // Odpowiedź na zapytanie (tablica wierszy) albo null, gdy zapytanie nie pasuje do formatu z zadania.
    function zapytanieSQL(nag, tab, liczbowa, s) {
        const m = RE_SQL.exec(s);
        if (!m) return null;
        const war = m[2] ? m[2].slice(7).split(' AND ').map((c) => c.split(' ')) : [];
        const idx = (k) => nag.indexOf(k);
        for (const [k, , v] of war) {
            if (KLUCZOWE.has(v)) return null;
            const j = idx(k);
            if (j >= 0 && liczbowa[j] && !(czyKanon(v) && Math.abs(Number(v)) <= 1e9)) return null;
        }
        let blad = false, tryb = 'wiersze', kolSum = -1;
        const wybrane = [], lista = m[1];
        if (lista === 'COUNT(*)') tryb = 'count';
        else if (lista.startsWith('SUM(')) { tryb = 'sum'; kolSum = idx(lista.slice(4, -1)); if (kolSum < 0 || !liczbowa[kolSum]) blad = true; }
        else if (lista === '*') nag.forEach((_, j) => wybrane.push(j));
        else for (const k of lista.split(',')) { const j = idx(k.trim()); if (j < 0) blad = true; else wybrane.push(j); }
        if (war.some(([k]) => idx(k) < 0) || (m[3] && idx(m[3]) < 0)) blad = true;
        if (blad) return ['BLAD'];
        const por = (i, j, v) => (liczbowa[j] ? cmp(Number(tab[i][j]), Number(v)) : cmp(tab[i][j], v));
        const OP = { '=': (c) => c === 0, '!=': (c) => c !== 0, '<': (c) => c < 0, '>': (c) => c > 0, '<=': (c) => c <= 0, '>=': (c) => c >= 0 };
        let pas = tab.map((_, i) => i).filter((i) => war.every(([k, op, v]) => OP[op](por(i, idx(k), v))));
        if (m[3]) {
            const j = idx(m[3]), zn = m[4] ? -1 : 1;
            pas = pas.map((i, p) => [i, p]).sort((a, b) => zn * por(a[0], j, tab[b[0]][j]) || a[1] - b[1]).map((x) => x[0]);
        }
        if (tryb === 'count') return [String(pas.length)];
        if (tryb === 'sum') return [String(suma(pas.map((i) => Number(tab[i][kolSum]))))];
        return [wybrane.map((j) => nag[j]).join(' '), ...pas.map((i) => wybrane.map((j) => tab[i][j]).join(' ')), `wierszy: ${pas.length}`];
    }

    return [
        // ================================================================ BAZA · łatwe
        {
            id: 'ss-b-temperatury-tygodnia', krok: 9, level: 'latwe',
            title: 'Temperatury tygodnia',
            short: 'Każdy wiersz to nazwa dnia i pomiary — czasem ani jednego. Najpierw słowo, potem while (ss >> t): najzimniej, najcieplej i dzień największej różnicy.',
            tags: ['ss >> dzien', 'while (ss >> t)', 'wiersz bez liczb'],
            statement: ['Stacja pogodowa zapisuje pomiary temperatury. Każdy wiersz zaczyna się nazwą dnia (jednym słowem), a po niej stoją pomiary z tego dnia — liczby całkowite, także ujemne, oddzielone spacjami. Pomiarów bywa różnie dużo, a gdy stacja była zepsuta, w wierszu jest sama nazwa dnia.',
                'Dla każdego wiersza wypisz nazwę dnia, dwukropek i najniższą oraz najwyższą temperaturę w postaci min..max — albo brak pomiarow, gdy pomiarów nie było. Na końcu wypisz dzień, w którym różnica między najwyższą a najniższą temperaturą była największa (gdy takich dni jest kilka — pierwszy z nich), i tę różnicę. Jeśli żaden dzień nie miał pomiarów, wypisz Najwieksza roznica: brak.',
                'Nazwę dnia wczytaj zwykłym ss >> dzien, a pomiary — pętlą while (ss >> t). Gdy pętla nie wykona ani jednego obrotu, dzień nie miał pomiarów — policz obroty licznikiem.'],
            input_format: ['Wiersze aż do końca wejścia, w każdym nazwa dnia i pomiary.'],
            output_format: ['Dla każdego wiersza: dzien: min..max albo dzien: brak pomiarow.', 'Ostatni wiersz: Najwieksza roznica: dzien (r) albo Najwieksza roznica: brak.'],
            constraints: ['od 1 do 1000 wierszy', 'w wierszu od 0 do 100 pomiarów', 'każdy pomiar od −50 do 50', 'nazwa dnia ma od 1 do 20 małych liter'],
            examples: [{ input: 'poniedzialek 3 5 -2 7\nwtorek\nsroda -4 -1\nczwartek 10', note: 'W poniedziałek było od −2 do 7 stopni, czyli różnica 9. We wtorek stacja nie działała. W środę różnica to 3, a w czwartek był jeden pomiar, więc najniższy i najwyższy są równe.' }],
            hint: R`string dzien; ss >> dzien; int t, mn = 100, mx = -100, ile = 0; while (ss >> t) { mn = min(mn, t); mx = max(mx, t); ile++; }. Jeśli ile == 0 — brak pomiarow. Największą różnicę trzymaj w zmiennej zaczynającej od −1 i zmieniaj tylko przy ostrym > — wtedy przy remisie zostaje pierwszy dzień.`,
            tests: (r) => {
                const gen = (n, maxP, pPusty) => Array.from({ length: n }, (_, i) => {
                    const d = DNI_TYG[i % 7];
                    if (r() < pPusty) return d;
                    const b = r.int(-35, 35);
                    return odstepy(r, [d, ...losy(r, r.int(1, maxP), Math.max(-50, b - 15), Math.min(50, b + 15))], 2);
                }).join('\n');
                return [gen(1000, 20, 0.1), gen(100, 100, 0.05), gen(14, 6, 0.3), 'wtorek\nsroda', 'piatek 0', 'sobota -50 50\nniedziela 50 -50\nponiedzialek 7 7 7', gen(300, 2, 0.6)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return l.length <= 1000 && l.every((w) => {
                    const t = slowaZ(w);
                    return /^[a-z]{1,20}( +-?\d+)*$/.test(w) && t.length <= 101 && t.slice(1).every((x) => calk(Number(x), -50, 50));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const o = [];
                let naj = -1, najD = '';
                for (const w of wiersze(inp)) {
                    const t = slowaZ(w), d = t[0], x = t.slice(1).map(Number);
                    if (!x.length) { o.push(`${d}: brak pomiarow`); continue; }
                    const mn = Math.min(...x), mx = Math.max(...x);
                    o.push(`${d}: ${mn}..${mx}`);
                    if (mx - mn > naj) { naj = mx - mn; najD = d; }
                }
                o.push(naj < 0 ? 'Najwieksza roznica: brak' : `Najwieksza roznica: ${najD} (${naj})`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia, najDzien;
    int najRoznica = -1;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string dzien;
        ss >> dzien;
        int t, mn = 100, mx = -100, ile = 0;
        while (ss >> t) {
            mn = min(mn, t);
            mx = max(mx, t);
            ile++;
        }
        if (ile == 0) {
            cout << dzien << ": brak pomiarow\n";
            continue;
        }
        cout << dzien << ": " << mn << ".." << mx << "\n";
        if (mx - mn > najRoznica) {
            najRoznica = mx - mn;
            najDzien = dzien;
        }
    }
    if (najRoznica < 0) cout << "Najwieksza roznica: brak\n";
    else cout << "Najwieksza roznica: " << najDzien << " (" << najRoznica << ")\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-glosowanie', krok: 9, level: 'latwe',
            title: 'Głosowanie nad wycieczką',
            short: 'Ola: Krakow, Zielona Gora — imię do dwukropka, potem miejsca po przecinkach. Liczy się tylko ostatni głos każdej osoby, a powtórzone miejsce — raz.',
            tags: ["getline(ss, imie, ':')", "getline(ss >> ws, m, ',')", 'map<string, set<string>>'],
            statement: ['Klasa wybiera cel wycieczki. Każdy głos to jeden wiersz: imię ucznia, dwukropek i miejsca, na które uczeń się zgadza, oddzielone przecinkami. Nazwa miejsca może mieć kilka słów (Zielona Gora), a po dwukropku i po każdym przecinku może stać jedna spacja. Można też oddać głos pusty — sam dwukropek.',
                'Uczniowie zmieniają zdanie: jeśli ktoś głosował kilka razy, liczy się tylko jego ostatni głos. Miejsce wpisane w jednym głosie dwa razy liczy się raz.',
                'Wypisz wszystkie miejsca, które dostały choć jeden głos, od najpopularniejszego (przy remisie — alfabetycznie), w postaci miejsce: liczba głosów. Na końcu wypisz, ile osób głosowało i ile z nich jako ostatni oddało głos pusty.',
                "Imię wczytaj przez getline(ss, imie, ':'), a miejsca pętlą while (getline(ss >> ws, miejsce, ',')) — ss >> ws przeskakuje spację przed każdym polem, ale zostawia spacje w środku nazwy."],
            input_format: ['Głosy aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Miejsca z liczbą głosów (miejsce: k), od największej liczby głosów.', 'Potem wiersze Glosujacych: g i Pustych glosow: p.'],
            constraints: ['od 1 do 1000 głosów', 'w głosie od 0 do 10 miejsc', 'imiona i nazwy miejsc składają się z liter alfabetu łacińskiego (nazwa miejsca może mieć spacje w środku)'],
            examples: [{ input: 'Ola: Krakow, Zielona Gora\nKuba: Gdansk,Krakow\nAla: Hel, Hel, Krakow\nOla: Hel\nEwa:', note: 'Ola zagłosowała dwa razy — liczy się tylko Hel, więc Zielona Gora wypada. Ala wpisała Hel dwa razy, ale to jeden głos. Hel i Krakow mają po 2 głosy (alfabetycznie najpierw Hel), Gdansk 1. Głosowały 4 osoby, a Ewa oddała głos pusty.' }],
            hint: R`map<string, set<string>> glos; — dla każdego wiersza zbierz miejsca do set<string> wybrane i zrób glos[imie] = wybrane; (nowy głos zastępuje stary). Potem policz map<string, int> ile, przepisz do vector<pair<int, string>> jako {-k, miejsce} i posortuj: minus odwraca kolejność liczby głosów, a nazwy zostają alfabetycznie.`,
            tests: (r) => {
                const glos = (imie, k) => {
                    const m = Array.from({ length: k }, () => r.pick(MIASTA));
                    if (k && r() < 0.2) m.push(r.pick(m));
                    return `${imie}:` + r.shuffle(m).map((x) => (r() < 0.8 ? ' ' : '') + x).join(',');
                };
                const gen = (n, ileImion, maxK, pPusty) => {
                    const im = r.shuffle(IMIONA).slice(0, ileImion);
                    return Array.from({ length: n }, () => glos(r.pick(im), r() < pPusty ? 0 : r.int(1, maxK))).join('\n');
                };
                return [gen(1000, 50, 5, 0.05), gen(200, 8, 9, 0.1), gen(30, 30, 3, 0.2), 'Ala:\nOla:', 'Ala: Hel', 'Ala: Hel\nAla:', 'Ola: Krakow,Krakow, Krakow\nKuba: Hel\nIga:Elk'];
            },
            check: (inp) => {
                const M = '[A-Z][a-z]*(?: [A-Z][a-z]*)*';
                const re = new RegExp(`^[A-Z][a-z]*:(?: ?${M}(?:, ?${M})*)?$`);
                const l = wiersze(inp);
                return l.length <= 1000 && l.every((w) => re.test(w) && (w.match(/,/g) || []).length <= 9) ? null : 'dane';
            },
            solve: (inp) => {
                const glos = new Map();
                for (const w of wiersze(inp)) {
                    const i = w.indexOf(':');
                    glos.set(w.slice(0, i), new Set(w.slice(i + 1).split(',').map((x) => x.replace(/^ +/, '')).filter(Boolean)));
                }
                const ile = new Map();
                let puste = 0;
                for (const s of glos.values()) {
                    if (!s.size) puste++;
                    for (const m of s) ile.set(m, (ile.get(m) || 0) + 1);
                }
                const o = [...ile].sort((a, b) => b[1] - a[1] || cmp(a[0], b[0])).map(([m, k]) => `${m}: ${k}`);
                return [...o, `Glosujacych: ${glos.size}`, `Pustych glosow: ${puste}`].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    map<string, set<string>> glos;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string imie, miejsce;
        getline(ss, imie, ':');
        set<string> wybrane;
        while (getline(ss >> ws, miejsce, ',')) wybrane.insert(miejsce);
        glos[imie] = wybrane;
    }
    map<string, int> ile;
    int puste = 0;
    for (auto &[imie, wybrane] : glos) {
        if (wybrane.empty()) puste++;
        for (const string &m : wybrane) ile[m]++;
    }
    vector<pair<int, string>> wyniki;
    for (auto &[m, k] : ile) wyniki.push_back({-k, m});
    sort(wyniki.begin(), wyniki.end());
    for (auto &[k, m] : wyniki) cout << m << ": " << -k << "\n";
    cout << "Glosujacych: " << glos.size() << "\n";
    cout << "Pustych glosow: " << puste << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-wyniki-siatkowki', krok: 9, level: 'latwe',
            title: 'Wyniki meczów siatkówki',
            short: 'Polska Brazylia 25:23 22:25 25:20 25:18 — dwie nazwy i nieznana liczba setów. while (ss >> a >> dwukropek >> b) policzy sety i małe punkty.',
            tags: ['ss >> A >> B', 'while (ss >> a >> c >> b)', 'najdłuższy set'],
            statement: ['Każdy wiersz to zapis meczu siatkówki: nazwy dwóch drużyn, a po nich wyniki kolejnych setów w postaci a:b (a to punkty pierwszej drużyny). Mecz trwa, aż któraś drużyna wygra 3 sety, więc setów jest od 3 do 5.',
                'Dla każdego meczu wypisz wynik w setach i sumę małych punktów: A s1:s2 B (p1:p2). Na końcu wypisz najdłuższy set całego turnieju — ten, w którym obie drużyny zdobyły razem najwięcej punktów (przy remisie pierwszy z nich) — w postaci Najdluzszy set: A-B a:b.',
                'Wiersz z meczem nie mówi, ile ma setów, dlatego czytaj go przez stringstream: najpierw ss >> A >> B, a potem pętla while (ss >> a >> dwukropek >> b), gdzie dwukropek to zmienna char.'],
            input_format: ['W pierwszym wierszu liczba meczów n.', 'W każdym z n kolejnych wierszy zapis meczu.'],
            output_format: ['n wierszy z wynikami meczów.', 'Ostatni wiersz: Najdluzszy set: A-B a:b.'],
            constraints: ['1 ≤ n ≤ 500', 'nazwy drużyn to słowa z liter, w meczu różne', 'w każdym secie od 0 do 50 punktów dla drużyny i jest zwycięzca'],
            examples: [{ input: '3\nPolska Brazylia 25:23 22:25 25:20 25:18\nWlochy Serbia 23:25 25:27 19:25\nFrancja Japonia 25:20 23:25 34:32 21:25 15:13', note: 'Polska wygrała trzy sety z czterech i zdobyła 25 + 22 + 25 + 25 = 97 małych punktów. Włosi przegrali 0:3. Francja wygrała dopiero w piątym secie, a set 34:32 (razem 66 punktów) jest najdłuższy.' }],
            hint: R`int a, b, setyA = 0, setyB = 0, pA = 0, pB = 0; char c; while (ss >> a >> c >> b) { if (a > b) setyA++; else setyB++; pA += a; pB += b; … }. Najdłuższy set pamiętaj w trzech zmiennych: nazwie meczu (A + "-" + B) i dwóch wynikach — zmieniaj je tylko wtedy, gdy a + b jest ostro większe.`,
            tests: (r) => {
                const mecz = (pDl) => {
                    const [A, B] = r.shuffle(DRUZYNY).slice(0, 2);
                    let sa = 0, sb = 0;
                    const s = [];
                    while (sa < 3 && sb < 3) {
                        const doIlu = sa + sb === 4 ? 15 : 25;
                        let w, p;
                        if (r() < pDl) { w = r.int(doIlu + 1, doIlu + 15); p = w - 2; } else { w = doIlu; p = r.int(0, doIlu - 2); }
                        if (r() < 0.5) { s.push(`${w}:${p}`); sa++; } else { s.push(`${p}:${w}`); sb++; }
                    }
                    return `${A} ${B} ${s.join(' ')}`;
                };
                const gen = (n, pDl) => `${n}\n` + Array.from({ length: n }, () => mecz(pDl)).join('\n');
                return [gen(500, 0.15), gen(40, 0.6), '1\nPolska Brazylia 25:0 25:0 25:0', '2\nKuba Iran 30:28 25:20 20:25 25:23\nChiny USA 28:30 25:18 25:19 25:21', gen(5, 0.3)];
            },
            check: (inp) => {
                const l = zN(inp, 1, 500);
                return l && l.every((w) => {
                    if (!/^[A-Za-z]+ [A-Za-z]+( \d+:\d+){3,5}$/.test(w)) return false;
                    const t = w.split(' ');
                    if (t[0] === t[1]) return false;
                    let sa = 0, sb = 0;
                    for (const s of t.slice(2)) {
                        if (sa === 3 || sb === 3) return false;
                        const [a, b] = s.split(':').map(Number);
                        if (!calk(a, 0, 50) || !calk(b, 0, 50) || a === b) return false;
                        if (a > b) sa++; else sb++;
                    }
                    return sa === 3 || sb === 3;
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const o = [];
                let naj = -1, najT = '';
                for (const w of wiersze(inp).slice(1)) {
                    const t = w.split(' ');
                    let sa = 0, sb = 0, pa = 0, pb = 0;
                    for (const s of t.slice(2)) {
                        const [a, b] = s.split(':').map(Number);
                        if (a > b) sa++; else sb++;
                        pa += a; pb += b;
                        if (a + b > naj) { naj = a + b; najT = `${t[0]}-${t[1]} ${a}:${b}`; }
                    }
                    o.push(`${t[0]} ${sa}:${sb} ${t[1]} (${pa}:${pb})`);
                }
                o.push(`Najdluzszy set: ${najT}`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    cin.ignore();
    string najMecz;
    int najA = 0, najB = 0;
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        string A, B;
        ss >> A >> B;
        int a, b, setyA = 0, setyB = 0, punktyA = 0, punktyB = 0;
        char dwukropek;
        while (ss >> a >> dwukropek >> b) {
            if (a > b) setyA++;
            else setyB++;
            punktyA += a;
            punktyB += b;
            if (a + b > najA + najB) {
                najA = a;
                najB = b;
                najMecz = A + "-" + B;
            }
        }
        cout << A << " " << setyA << ":" << setyB << " " << B << " (" << punktyA << ":" << punktyB << ")\n";
    }
    cout << "Najdluzszy set: " << najMecz << " " << najA << ":" << najB << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-okrazenia', krok: 9, level: 'latwe',
            title: 'Czasy okrążeń',
            short: 'Kierowca i czasy okrążeń 1:23.45 — minuty, dwukropek, sekundy, kropka, setne. Ranking tych, którzy przejechali cały wyścig, i DNF dla reszty.',
            tags: ['ss >> m >> z1 >> s >> z2 >> cs', 'czas w setnych', 'setw(2) i setfill'],
            statement: ['Wyścig ma k okrążeń. Dla każdego kierowcy dostajesz wiersz: nazwisko i czasy przejechanych okrążeń w postaci m:ss.cc (minuty, sekundy i setne sekundy). Kto przejechał mniej niż k okrążeń, nie ukończył wyścigu.',
                'Wypisz ranking kierowców, którzy przejechali wszystkie k okrążeń — od najmniejszej sumy czasów (przy remisie w kolejności z wejścia): miejsce, nazwisko, suma czasów i najlepsze okrążenie tego kierowcy, oba czasy w zapisie m:ss.cc. Potem, w kolejności z wejścia, kierowców, którzy nie ukończyli: DNF nazwisko (j/k), gdzie j to liczba przejechanych okrążeń. Na końcu wypisz najszybsze okrążenie całego wyścigu, licząc także kierowców z DNF (przy remisie — kierowcę wcześniejszego w wejściu).',
                'Czas 1:23.45 wczytasz jednym łańcuchem ss >> m >> z1 >> s >> z2 >> cs, gdzie z1 i z2 to zmienne char. Najwygodniej od razu zamienić go na setne sekundy: (m · 60 + s) · 100 + cs.'],
            input_format: ['W pierwszym wierszu liczby k i n — liczba okrążeń wyścigu i liczba kierowców.', 'W każdym z n kolejnych wierszy nazwisko i czasy okrążeń.'],
            output_format: ['Ranking: miejsce. nazwisko suma (najlepsze czas).', 'Potem wiersze DNF nazwisko (j/k).', 'Ostatni wiersz: Najszybsze okrazenie: nazwisko czas.'],
            constraints: ['1 ≤ k ≤ 50', '1 ≤ n ≤ 500', 'każdy kierowca przejechał od 1 do k okrążeń', 'w czasie okrążenia minuty od 0 do 9, sekundy i setne zawsze dwiema cyframi, czas większy od zera'],
            examples: [{ input: '3 4\nKowalski 1:23.45 1:22.10 1:24.03\nNowak 1:21.99 1:25.00\nWisniewska 1:22.50 1:22.50 1:22.61\nLis 1:30.00 1:20.05 1:25.00', note: 'Wiśniewska przejechała trzy okrążenia w 4:07.61, Kowalski w 4:09.58, a Lis w 4:15.05. Nowak ma tylko dwa okrążenia — DNF. Najszybsze okrążenie (1:20.05) przejechał Lis.' }],
            hint: R`Ranking trzymaj jako vector<pair<int, int>> par (suma, numer kierowcy) — sort ustawi je po sumie, a przy remisie po numerze, czyli w kolejności z wejścia. Czas zamieniaj na napis funkcją, która składa go w stringstream: out << t / 6000 << ":" << setw(2) << setfill('0') << t / 100 % 60 << "." << setw(2) << t % 100;.`,
            tests: (r) => {
                const gen = (k, n, pDnf) => {
                    const w = Array.from({ length: n }, () => {
                        const tempo = r.int(6500, 9500);
                        const ile = r() < pDnf ? r.int(1, Math.max(1, k - 1)) : k;
                        return [r.pick(NAZWISKA), ...Array.from({ length: ile }, () => czasOkr(tempo + r.int(-400, 800)))].join(' ');
                    });
                    return `${k} ${n}\n${w.join('\n')}`;
                };
                return [gen(50, 150, 0.1), gen(10, 500, 0.2), gen(1, 30, 0), gen(5, 3, 1), '2 3\nNowak 1:00.00 1:00.00\nLis 0:59.00 1:01.00\nMazur 0:59.00', '1 1\nKrol 0:00.01', gen(3, 40, 0.3)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                const m = l[0].match(/^(\d+) (\d+)$/);
                if (!m || !calk(Number(m[1]), 1, 50) || !calk(Number(m[2]), 1, 500) || l.length !== Number(m[2]) + 1) return 'dane';
                const k = Number(m[1]);
                return l.slice(1).every((w) => /^[A-Za-z]+( \d:[0-5]\d\.\d\d)+$/.test(w) && w.split(' ').length - 1 <= k && !w.includes(' 0:00.00')) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), k = Number(l[0].split(' ')[0]);
                const kier = l.slice(1).map((w) => {
                    const t = w.split(' ');
                    const o = t.slice(1).map((x) => { const [m, reszta] = x.split(':'); const [s, c] = reszta.split('.'); return (Number(m) * 60 + Number(s)) * 100 + Number(c); });
                    return { n: t[0], o, s: suma(o), b: Math.min(...o) };
                });
                const out = kier.filter((x) => x.o.length === k).sort((a, b) => a.s - b.s).map((x, i) => `${i + 1}. ${x.n} ${czasOkr(x.s)} (najlepsze ${czasOkr(x.b)})`);
                kier.filter((x) => x.o.length < k).forEach((x) => out.push(`DNF ${x.n} (${x.o.length}/${k})`));
                let rek = kier[0];
                for (const x of kier) if (x.b < rek.b) rek = x;
                out.push(`Najszybsze okrazenie: ${rek.n} ${czasOkr(rek.b)}`);
                return out.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
string czas(int t) {
    stringstream out;
    out << t / 6000 << ":" << setw(2) << setfill('0') << t / 100 % 60 << "." << setw(2) << t % 100;
    return out.str();
}
int main() {
    int k, n;
    cin >> k >> n;
    cin.ignore();
    vector<string> nazwisko(n);
    vector<int> ile(n, 0), najlepsze(n, INT_MAX);
    vector<pair<int, int>> ranking;
    int rekordzista = 0;
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        ss >> nazwisko[i];
        int m, s, cs, suma = 0;
        char z1, z2;
        while (ss >> m >> z1 >> s >> z2 >> cs) {
            int t = (m * 60 + s) * 100 + cs;
            suma += t;
            ile[i]++;
            najlepsze[i] = min(najlepsze[i], t);
        }
        if (ile[i] == k) ranking.push_back({suma, i});
        if (najlepsze[i] < najlepsze[rekordzista]) rekordzista = i;
    }
    sort(ranking.begin(), ranking.end());
    for (int j = 0; j < (int)ranking.size(); j++) {
        int i = ranking[j].second;
        cout << j + 1 << ". " << nazwisko[i] << " " << czas(ranking[j].first) << " (najlepsze " << czas(najlepsze[i]) << ")\n";
    }
    for (int i = 0; i < n; i++) {
        if (ile[i] < k) cout << "DNF " << nazwisko[i] << " (" << ile[i] << "/" << k << ")\n";
    }
    cout << "Najszybsze okrazenie: " << nazwisko[rekordzista] << " " << czas(najlepsze[rekordzista]) << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-wielokat', krok: 9, level: 'latwe',
            title: 'Pole wielokąta',
            short: 'Wierzchołki (x,y) w jednym wierszu, czasem ze spacjami w nawiasach. Zjadacze nawiasów i przecinka, a potem wzór sznurowadłowy — pole co do połówki, bez double.',
            tags: ['ss >> z1 >> x >> z2 >> y >> z3', 'wzór sznurowadłowy', 'long long'],
            statement: ['Każdy wiersz opisuje wielokąt: jego wierzchołki w kolejności wzdłuż brzegu, zapisane jako (x,y) i oddzielone spacjami. Wewnątrz nawiasów też mogą stać spacje, na przykład ( 3 , -4 ). Wielokąt nie przecina sam siebie.',
                'Pole policzysz wzorem sznurowadłowym: 2 · pole = |x₁·y₂ − x₂·y₁ + x₂·y₃ − x₃·y₂ + … + xₙ·y₁ − x₁·yₙ| (w ostatnim składniku wracasz do pierwszego wierzchołka). Współrzędne są całkowite, więc podwojone pole też jest całkowite, a samo pole kończy się na .0 albo .5.',
                'Dla każdego wielokąta wypisz jego pole z jedną cyfrą po kropce, a na końcu numer wielokąta o największym polu (numeracja od 1, przy remisie — pierwszy z nich).',
                'Operator >> pomija spacje także przed znakiem, więc łańcuch ss >> z1 >> x >> z2 >> y >> z3 (z1, z2 i z3 typu char) wczyta wierzchołek bez względu na spacje w środku.'],
            input_format: ['Wielokąty aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Dla każdego wielokąta jego pole z jedną cyfrą po kropce.', 'Ostatni wiersz: Najwiekszy: nr.'],
            constraints: ['od 1 do 1000 wielokątów', 'każdy ma od 3 do 1000 wierzchołków', '|x|, |y| ≤ 10 000'],
            examples: [{ input: '(0,0) (4,0) (4,3)\n(0,0) (2,0) (2,2) (0,2)\n( 1 , 1 ) (5,2)  (3, 6) (-2,4)', note: 'Trójkąt prostokątny o przyprostokątnych 4 i 3 ma pole 6, a kwadrat 2 × 2 — pole 4. Dla trzeciego wielokąta składniki to −3, 24, 24 i −6, razem 39, więc pole wynosi 19.5 — i to jest największe pole.' }],
            hint: R`Zbierz wierzchołki do vector<long long> x, y;, a potem s += x[i] * y[j] - x[j] * y[i]; dla j = (i + 1) % n. Pole wypisz bez double: po s = llabs(s); wystarczy cout << s / 2 << (s % 2 == 1 ? ".5" : ".0");.`,
            tests: (r) => {
                const wiel = (n, Rr) => {
                    const cx = r.int(-(10000 - Rr), 10000 - Rr), cy = r.int(-(10000 - Rr), 10000 - Rr);
                    const kat = Array.from({ length: n }, () => r() * 2 * Math.PI).sort((a, b) => a - b);
                    const pkt = kat.map((a) => { const d = r.int(Math.ceil(Rr / 4), Rr); return [Math.round(cx + d * Math.cos(a)), Math.round(cy + d * Math.sin(a))]; });
                    if (r() < 0.5) pkt.reverse();
                    return pkt.map(([x, y]) => r.pick([`(${x},${y})`, `(${x},${y})`, `(${x}, ${y})`, `( ${x} , ${y} )`, `(${x} ,${y})`]));
                };
                const gen = (ile, a, b, Rr) => Array.from({ length: ile }, () => odstepy(r, wiel(r.int(a, b), Rr), 2)).join('\n');
                return [gen(4, 1000, 1000, 10000), gen(1000, 3, 8, 1000), gen(50, 3, 30, 10000), '(0,0) (1,0) (2,0)', '(-10000,-10000) (10000,-10000) (10000,10000) (-10000,10000)', '(0,0) (0,2) (2,2) (2,0)\n(5,5) (7,5) (7,7) (5,7)\n(0,0) (3,0) (0,1)'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                const PKT = '\\( *-?\\d+ *, *-?\\d+ *\\)';
                const re = new RegExp(`^${PKT}( +${PKT})*$`);
                return l.length <= 1000 && l.every((w) => {
                    if (!re.test(w)) return false;
                    const p = w.match(/-?\d+/g).map(Number);
                    return calk(p.length / 2, 3, 1000) && p.every((x) => calk(x, -10000, 10000));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const o = [];
                let naj = -1, najNr = 0;
                wiersze(inp).forEach((w, i) => {
                    const p = w.match(/-?\d+/g).map(Number), n = p.length / 2;
                    let s = 0;
                    for (let k = 0; k < n; k++) { const j = (k + 1) % n; s += p[2 * k] * p[2 * j + 1] - p[2 * j] * p[2 * k + 1]; }
                    s = Math.abs(s);
                    o.push(`${Math.floor(s / 2)}.${s % 2 ? 5 : 0}`);
                    if (s > naj) { naj = s; najNr = i + 1; }
                });
                o.push(`Najwiekszy: ${najNr}`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    int nr = 0, najNr = 0;
    long long najPodwojone = -1;
    while (getline(cin, linia)) {
        nr++;
        stringstream ss(linia);
        vector<long long> x, y;
        long long a, b;
        char z1, z2, z3;
        while (ss >> z1 >> a >> z2 >> b >> z3) {
            x.push_back(a);
            y.push_back(b);
        }
        int n = x.size();
        long long s = 0;
        for (int i = 0; i < n; i++) {
            int j = (i + 1) % n;
            s += x[i] * y[j] - x[j] * y[i];
        }
        s = llabs(s);
        cout << s / 2 << (s % 2 == 1 ? ".5" : ".0") << "\n";
        if (s > najPodwojone) {
            najPodwojone = s;
            najNr = nr;
        }
    }
    cout << "Najwiekszy: " << najNr << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-faktura', krok: 9, level: 'latwe',
            title: 'Faktura z kilkoma stawkami VAT',
            short: 'chleb | 2 | 4.50 | 5% — pozycje faktury z kreskami, kropką i procentem. Netto sumuj osobno dla każdej stawki, a VAT licz od sumy i zaokrąglaj do grosza.',
            tags: ['zjadacze | . %', 'kwoty w groszach', 'map<int, long long>'],
            statement: ['Każda pozycja faktury to wiersz nazwa | ilosc | cena | stawka%: nazwa towaru (jedno słowo), liczba sztuk, cena netto jednej sztuki (złote, kropka i zawsze dwie cyfry groszy) oraz stawka VAT: 23%, 8%, 5% albo 0%.',
                'Na fakturze VAT liczy się od sumy netto wszystkich pozycji z tą samą stawką: VAT = netto · stawka / 100, zaokrąglone do pełnego grosza (połówka grosza w górę). W groszach to po prostu (netto · stawka + 50) / 100 w dzieleniu całkowitym. Brutto = netto + VAT.',
                'Dla każdej stawki, która wystąpiła na fakturze, od największej, wypisz wiersz stawka%: netto X, VAT Y, brutto Z, a na końcu wiersz RAZEM z sumami tych trzech kwot. Wszystkie kwoty pisz z kropką i dwiema cyframi groszy.',
                'Pola są rozdzielone kreskami ze spacjami, więc wystarczy jeden łańcuch: ss >> nazwa >> kreska >> ilosc >> kreska >> zl >> kropka >> gr >> kreska >> stawka >> procent — kreska, kropka i procent to zmienne char.'],
            input_format: ['W pierwszym wierszu liczba pozycji n.', 'W każdym z n kolejnych wierszy jedna pozycja faktury.'],
            output_format: ['Wiersze stawka%: netto X, VAT Y, brutto Z — od największej stawki.', 'Ostatni wiersz: RAZEM: netto X, VAT Y, brutto Z.'],
            constraints: ['1 ≤ n ≤ 1000', '1 ≤ ilosc ≤ 1000', 'cena od 0.01 do 9999.99'],
            examples: [{ input: '5\nchleb | 2 | 4.50 | 5%\nkawa | 1 | 25.99 | 23%\nmaslo | 3 | 7.20 | 5%\nladowarka | 1 | 49.00 | 23%\nwoda | 6 | 2.10 | 8%', note: 'Stawka 23%: netto 25.99 + 49.00 = 74.99, VAT 17.2477 → 17.25. Stawka 8%: netto 12.60, VAT 1.008 → 1.01. Stawka 5%: netto 9.00 + 21.60 = 30.60, VAT 1.53. Razem netto 118.19, VAT 19.79, brutto 137.98.' }],
            hint: R`Netto każdej stawki zbieraj w groszach: map<int, long long> netto; netto[stawka] += ilosc * (zl * 100 + gr);. Potem przejdź po stawkach w kolejności 23, 8, 5, 0 i pomiń te, których nie ma (netto.count(s) == 0). Kwotę zamieniaj na napis funkcją: out << g / 100 << "." << setw(2) << setfill('0') << g % 100;.`,
            tests: (r) => {
                const gen = (n, maxIl, maxC, st) => `${n}\n` + Array.from({ length: n }, () => `${r.pick(PRODUKTY)} | ${r.int(1, maxIl)} | ${zl(r.int(1, maxC))} | ${r.pick(st)}%`).join('\n');
                return [gen(1000, 1000, 999999, [23, 8, 5, 0]), gen(50, 10, 5000, [23]), gen(6, 3, 1000, [0, 5]), '1\nwoda | 1 | 0.01 | 23%', '3\nser | 1 | 2.50 | 23%\nmleko | 1 | 0.10 | 5%\nchleb | 1 | 10.00 | 8%', gen(200, 100, 99999, [23, 8, 5, 0])];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => {
                    const m = w.match(/^[a-z]+ \| ([1-9]\d*) \| (0|[1-9]\d*)\.(\d\d) \| (23|8|5|0)%$/);
                    return m && calk(Number(m[1]), 1, 1000) && calk(Number(m[2]) * 100 + Number(m[3]), 1, 999999);
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const N = new Map();
                for (const w of wiersze(inp).slice(1)) {
                    const [, il, c, st] = w.split(' | ');
                    const [z, g] = c.split('.').map(Number), s = Number(st.slice(0, -1));
                    N.set(s, (N.get(s) || 0) + Number(il) * (z * 100 + g));
                }
                const o = [];
                let sN = 0, sV = 0;
                for (const s of [23, 8, 5, 0]) {
                    if (!N.has(s)) continue;
                    const n = N.get(s), v = Math.floor((n * s + 50) / 100);
                    o.push(`${s}%: netto ${zl(n)}, VAT ${zl(v)}, brutto ${zl(n + v)}`);
                    sN += n; sV += v;
                }
                o.push(`RAZEM: netto ${zl(sN)}, VAT ${zl(sV)}, brutto ${zl(sN + sV)}`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
string kwota(long long g) {
    stringstream out;
    out << g / 100 << "." << setw(2) << setfill('0') << g % 100;
    return out.str();
}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    map<int, long long> netto;
    for (int i = 0; i < n; i++) {
        string linia;
        getline(cin, linia);
        stringstream ss(linia);
        string nazwa;
        char kreska, kropka, procent;
        long long ilosc, zl, gr;
        int stawka;
        ss >> nazwa >> kreska >> ilosc >> kreska >> zl >> kropka >> gr >> kreska >> stawka >> procent;
        netto[stawka] += ilosc * (zl * 100 + gr);
    }
    int stawki[] = {23, 8, 5, 0};
    long long sumaNetto = 0, sumaVat = 0;
    for (int s : stawki) {
        if (netto.count(s) == 0) continue;
        long long ne = netto[s], vat = (ne * s + 50) / 100;
        cout << s << "%: netto " << kwota(ne) << ", VAT " << kwota(vat) << ", brutto " << kwota(ne + vat) << "\n";
        sumaNetto += ne;
        sumaVat += vat;
    }
    cout << "RAZEM: netto " << kwota(sumaNetto) << ", VAT " << kwota(sumaVat) << ", brutto " << kwota(sumaNetto + sumaVat) << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-kolor-hex', krok: 9, level: 'latwe',
            title: 'Kolory: #RRGGBB i rgb()',
            short: 'Kolor raz jako #FF8000 albo #F80, raz jako rgb(255, 128, 0). Przetłumacz każdy na drugi zapis — z hex strumień czyta i pisze liczby szesnastkowo.',
            tags: ['h >> hex >> x', 'uppercase i setw(2)', 'zjadacze w rgb( , , )'],
            statement: ['Twórcy stron internetowych zapisują kolory na trzy sposoby: #RRGGBB (trzy dwucyfrowe liczby szesnastkowe — czerwony, zielony i niebieski), skrócone #RGB (każda cyfra liczy się podwójnie: #F80 to #FF8800) albo rgb(r, g, b) z trzema liczbami dziesiętnymi od 0 do 255. Cyfry szesnastkowe mogą być wielkimi albo małymi literami.',
                'Kolor zapisany z # wypisz jako rgb(r, g, b) (przecinek i spacja między liczbami), a kolor zapisany jako rgb(…) — jako #RRGGBB wielkimi literami. Na końcu wypisz najjaśniejszy kolor — ten z największą sumą r + g + b (przy remisie pierwszy z nich) — w zapisie #RRGGBB.',
                "Strumień potrafi czytać i pisać liczby szesnastkowo: stringstream h(\"1A\"); h >> hex >> x; daje 26, a out << uppercase << hex << setw(2) << setfill('0') << 10; daje 0A."],
            input_format: ['W pierwszym wierszu liczba kolorów n.', 'W każdym z n kolejnych wierszy jeden kolor.'],
            output_format: ['n wierszy: każdy kolor w drugim zapisie.', 'Ostatni wiersz: Najjasniejszy: #RRGGBB.'],
            constraints: ['1 ≤ n ≤ 1000', 'w rgb(…) po przecinku stoi jedna spacja albo żadna'],
            examples: [{ input: '5\n#FF8000\nrgb(255, 255, 255)\n#0f0\nrgb(18,52,86)\n#1A2b3C', note: 'FF to 255, 80 to 128, a 00 to 0. #0f0 to #00FF00, czyli rgb(0, 255, 0). Liczby 18, 52 i 86 to szesnastkowo 12, 34 i 56. Najjaśniejszy jest biały: suma 765.' }],
            hint: R`int zHex(string s) { stringstream h(s); int x; h >> hex >> x; return x; } wywołaj dla s.substr(1, 2), s.substr(3, 2) i s.substr(5, 2), a dla #RGB dla string(2, s[1]), string(2, s[2]) i string(2, s[3]). rgb(…) czytaj ze strumienia na s.substr(4): ss >> r >> c >> g >> c >> b;.`,
            tests: (r) => {
                const HX = '0123456789ABCDEF';
                const hexS = (k, pMale) => '#' + Array.from({ length: k }, () => { const c = HX[r.int(0, 15)]; return r() < pMale ? c.toLowerCase() : c; }).join('');
                const kol = () => {
                    const t = r.int(0, 2);
                    if (t === 0) return hexS(6, r() < 0.5 ? 0 : 0.5);
                    if (t === 1) return hexS(3, r() < 0.5 ? 0 : 0.5);
                    const sp = () => (r() < 0.6 ? ' ' : '');
                    const [a, b, c] = losy(r, 3, 0, 255);
                    return `rgb(${a},${sp()}${b},${sp()}${c})`;
                };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, kol).join('\n');
                return [gen(1000), gen(30), '1\n#000', '2\nrgb(0,0,0)\n#000000', '3\n#FFF\nrgb(255, 255, 255)\n#ffffff', '4\nrgb(1, 2, 3)\nrgb(3,2,1)\n#010203\n#a0B0c0'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => {
                    if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(w)) return true;
                    const m = w.match(/^rgb\((0|[1-9]\d{0,2}), ?(0|[1-9]\d{0,2}), ?(0|[1-9]\d{0,2})\)$/);
                    return m && [m[1], m[2], m[3]].every((x) => Number(x) <= 255);
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const H2 = (x) => x.toString(16).toUpperCase().padStart(2, '0');
                const o = [];
                let naj = -1, najK = '';
                for (const w of wiersze(inp).slice(1)) {
                    let c;
                    if (w[0] === '#') {
                        const k = w.length === 4 ? w.slice(1).split('').map((x) => x + x) : [w.slice(1, 3), w.slice(3, 5), w.slice(5, 7)];
                        c = k.map((x) => parseInt(x, 16));
                        o.push(`rgb(${c.join(', ')})`);
                    } else {
                        c = w.match(/\d+/g).map(Number);
                        o.push('#' + c.map(H2).join(''));
                    }
                    if (suma(c) > naj) { naj = suma(c); najK = '#' + c.map(H2).join(''); }
                }
                o.push(`Najjasniejszy: ${najK}`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int zHex(string s) {
    stringstream h(s);
    int x;
    h >> hex >> x;
    return x;
}
string naHex(int r, int g, int b) {
    stringstream out;
    out << "#" << uppercase << hex << setfill('0') << setw(2) << r << setw(2) << g << setw(2) << b;
    return out.str();
}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    string najKolor;
    int najJasnosc = -1;
    for (int i = 0; i < n; i++) {
        string s;
        getline(cin, s);
        int r, g, b;
        if (s[0] == '#') {
            if (s.size() == 4) {
                r = zHex(string(2, s[1]));
                g = zHex(string(2, s[2]));
                b = zHex(string(2, s[3]));
            } else {
                r = zHex(s.substr(1, 2));
                g = zHex(s.substr(3, 2));
                b = zHex(s.substr(5, 2));
            }
            cout << "rgb(" << r << ", " << g << ", " << b << ")\n";
        } else {
            stringstream ss(s.substr(4));
            char c;
            ss >> r >> c >> g >> c >> b;
            cout << naHex(r, g, b) << "\n";
        }
        if (r + g + b > najJasnosc) {
            najJasnosc = r + g + b;
            najKolor = naHex(r, g, b);
        }
    }
    cout << "Najjasniejszy: " << najKolor << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-godziny-12-24', krok: 9, level: 'latwe',
            title: 'Zegar 12- i 24-godzinny',
            short: '7:05 PM czy 19:05? Po godzinie i minutach spróbuj wczytać jeszcze słowo — jeśli się uda, to zapis z AM/PM. Zamień każdy czas na drugi zapis.',
            tags: ['if (ss >> pora)', '12 AM to 00', 'setw(2) i setfill'],
            statement: ['W Polsce piszemy godziny od 00:00 do 23:59, a w wielu krajach — od 1 do 12 z dopiskiem AM (przed południem) albo PM (po południu). Północ to 12:00 AM, południe to 12:00 PM, a 1:15 PM to 13:15.',
                'Każdy wiersz zawiera czas w jednym z dwóch zapisów: 24-godzinnym HH:MM (godzina zawsze dwiema cyframi) albo 12-godzinnym h:mm AM lub h:mm PM (godzina od 1 do 12, czasem z zerem z przodu; między minutami a AM/PM stoi spacja albo nic). Zamień każdy czas na drugi zapis: 24-godzinny wypisuj jako HH:MM, a 12-godzinny jako h:mm AM albo h:mm PM — bez zera z przodu godziny i ze spacją przed AM/PM.',
                'Na końcu wypisz najwcześniejszą i najpóźniejszą ze wszystkich godzin (licząc od północy) w zapisie 24-godzinnym: Od HH:MM do HH:MM.',
                'Po ss >> h >> dwukropek >> m spróbuj wczytać jeszcze słowo: if (ss >> pora). Jeśli się udało, czas był w zapisie z AM/PM. Wczytywanie minut kończy się na literze, więc 7:05PM bez spacji też zadziała.'],
            input_format: ['Czasy aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Dla każdego czasu ten sam czas w drugim zapisie.', 'Ostatni wiersz: Od HH:MM do HH:MM.'],
            constraints: ['od 1 do 1000 czasów'],
            examples: [{ input: '7:05 PM\n12:00 AM\n00:30\n13:15\n12:45PM\n09:00', note: '12:00 AM to północ, czyli 00:00, a 00:30 to pół godziny po północy — 12:30 AM. 12:45PM to kwadrans przed pierwszą po południu, czyli 12:45. Najwcześniejsza godzina to 00:00, najpóźniejsza — 19:05.' }],
            hint: R`Dla zapisu z AM/PM: h %= 12; if (pora == "PM") h += 12; — wtedy 12 AM daje 0, a 12 PM daje 12. W drugą stronę: int h12 = h % 12; if (h12 == 0) h12 = 12; i AM, gdy h < 12. Do szukania najwcześniejszej i najpóźniejszej godziny licz minuty od północy: h * 60 + m (z godziną już w zapisie 24-godzinnym).`,
            tests: (r) => {
                const g12 = (min) => { const h = Math.floor(min / 60), m = min % 60, hh = h % 12 || 12; return `${r() < 0.2 ? pad2(hh) : hh}:${pad2(m)}${r() < 0.7 ? ' ' : ''}${h < 12 ? 'AM' : 'PM'}`; };
                const g24 = (min) => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;
                const gen = (n) => Array.from({ length: n }, () => { const t = r.int(0, 1439); return r() < 0.5 ? g12(t) : g24(t); }).join('\n');
                return [gen(1000), gen(25), '12:00 AM\n12:00 PM\n00:00\n12:00\n11:59 PM\n23:59\n12:59AM\n01:00', '06:30', '9:15AM', gen(3)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return l.length <= 1000 && l.every((w) => {
                    let m = w.match(/^(\d{1,2}):(\d\d) ?(AM|PM)$/);
                    if (m) return calk(Number(m[1]), 1, 12) && calk(Number(m[2]), 0, 59);
                    m = w.match(/^(\d\d):(\d\d)$/);
                    return m && calk(Number(m[1]), 0, 23) && calk(Number(m[2]), 0, 59);
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const o = [];
                let od = 1440, doo = -1;
                for (const w of wiersze(inp)) {
                    const m = w.match(/^(\d+):(\d\d) ?(AM|PM)?$/);
                    let g = Number(m[1]);
                    const mi = Number(m[2]);
                    if (m[3]) { g %= 12; if (m[3] === 'PM') g += 12; o.push(`${pad2(g)}:${pad2(mi)}`); } else o.push(`${g % 12 || 12}:${pad2(mi)} ${g < 12 ? 'AM' : 'PM'}`);
                    od = Math.min(od, g * 60 + mi); doo = Math.max(doo, g * 60 + mi);
                }
                o.push(`Od ${pad2(Math.floor(od / 60))}:${pad2(od % 60)} do ${pad2(Math.floor(doo / 60))}:${pad2(doo % 60)}`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    int poczatek = 24 * 60, koniec = -1;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int h, m;
        char dwukropek;
        string pora;
        ss >> h >> dwukropek >> m;
        if (ss >> pora) {
            h %= 12;
            if (pora == "PM") h += 12;
            cout << setw(2) << setfill('0') << h << ":" << setw(2) << m << "\n";
        } else {
            int h12 = h % 12;
            if (h12 == 0) h12 = 12;
            cout << h12 << ":" << setw(2) << setfill('0') << m << (h < 12 ? " AM" : " PM") << "\n";
        }
        poczatek = min(poczatek, h * 60 + m);
        koniec = max(koniec, h * 60 + m);
    }
    cout << "Od " << setw(2) << setfill('0') << poczatek / 60 << ":" << setw(2) << poczatek % 60;
    cout << " do " << setw(2) << koniec / 60 << ":" << setw(2) << koniec % 60 << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-telefony', krok: 9, level: 'latwe',
            title: 'Numery telefonów',
            short: 'Imię, a po nim numer zapisany jak popadnie: +48 601-234-567, (+48) 600123456, 0048 602 345 678. Resztę wiersza weź przez getline(ss >> ws, numer) i ujednolić.',
            tags: ['getline(ss >> ws, numer)', 'same cyfry', 'set<string>'],
            statement: ['W kontaktach szkolnego klubu numery telefonów są zapisane na różne sposoby: ze spacjami, z myślnikami, z nawiasami, z numerem kierunkowym Polski (+48, 0048 albo 48) albo bez niego. Każdy wiersz to imię i numer — cała reszta wiersza po imieniu.',
                'Ujednolić numery według reguły: weź z numeru same cyfry. Jeśli jest ich dokładnie 9 — to numer. Jeśli jest ich 11 i zaczynają się od 48 albo jest ich 13 i zaczynają się od 0048 — odetnij ten początek. W każdym innym przypadku numer jest błędny.',
                'Dla każdego wiersza wypisz imię, dwukropek i numer w postaci +48 XXX XXX XXX albo BLEDNY NUMER. Na końcu wypisz, ile różnych poprawnych numerów jest w kontaktach.',
                'Imię wczytaj przez ss >> imie, a cały numer — razem ze spacjami — przez getline(ss >> ws, numer). Gotowy numer najłatwiej skleić z kawałków: "+48 " + c.substr(0, 3) + " " + c.substr(3, 3) + " " + c.substr(6, 3).'],
            input_format: ['Kontakty aż do końca wejścia, po jednym w wierszu: imię i numer.'],
            output_format: ['Dla każdego kontaktu: imie: +48 XXX XXX XXX albo imie: BLEDNY NUMER.', 'Ostatni wiersz: Roznych numerow: k.'],
            constraints: ['od 1 do 1000 kontaktów', 'imię składa się z liter', 'numer ma najwyżej 30 znaków: cyfry, spacje, myślniki, nawiasy i plusy'],
            examples: [{ input: 'Ala 600 123 456\nKuba +48 601-234-567\nOla (+48) 600123456\nEwa 0048 602 345 678\nJan 60-12-34\nIga +49 151 234 567', note: 'Ola ma ten sam numer co Ala, tylko inaczej zapisany. Numer Jana ma tylko 6 cyfr, a numer Igi to 11 cyfr zaczynających się od 49 (kierunkowy Niemiec) — oba są błędne. Różne poprawne numery są trzy.' }],
            hint: R`string cyfry; for (char c : numer) if (isdigit(c)) cyfry += c;. Potem: if (cyfry.size() == 11 && cyfry.substr(0, 2) == "48") cyfry = cyfry.substr(2); else if (cyfry.size() == 13 && cyfry.substr(0, 4) == "0048") cyfry = cyfry.substr(4);. Poprawne numery wkładaj do set<string> — jego size() to liczba różnych numerów.`,
            tests: (r) => {
                const numer = (d, pZle) => {
                    const gr = r.pick([[3, 3, 3], [3, 3, 3], [3, 2, 2, 2], [9], [2, 3, 2, 2], [3, 6]]);
                    let p = 0;
                    const g = gr.map((k) => { const s = d.slice(p, p + k); p += k; return s; });
                    const sep = r.pick([' ', ' ', '-', '']);
                    let s = r.pick(['', '', '', '+48 ', '+48', '(+48) ', '0048 ', '48 ', '+48-']) + g.join(sep);
                    if (r() < pZle) { const e = r.int(0, 2); s = e === 0 ? s.slice(0, -1) : e === 1 ? s + r.int(0, 9) : '+49 ' + g.join(sep); }
                    return s;
                };
                const gen = (n, pula, pZle) => {
                    const P9 = Array.from({ length: pula }, () => String(r.int(500000000, 899999999)));
                    return Array.from({ length: n }, () => `${r.pick(IMIONA)} ${numer(r.pick(P9), pZle)}`).join('\n');
                };
                return [gen(800, 300, 0.15), gen(50, 10, 0.2), gen(10, 10, 0), 'Ala 600 123 456\nOla 600123456\nEla +48600123456', 'Jan 4860012345', 'Iga 48 600 123 456 7'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return l.length <= 1000 && l.every((w) => { const m = w.match(/^[A-Za-z]+ ([0-9(+][0-9 ()+-]*)$/); return m && m[1].length <= 30 && /\d$/.test(m[1]); }) ? null : 'dane';
            },
            solve: (inp) => {
                const o = [], rozne = new Set();
                for (const w of wiersze(inp)) {
                    const i = w.indexOf(' '), imie = w.slice(0, i);
                    let c = w.slice(i + 1).replace(/\D/g, '');
                    if (c.length === 11 && c.startsWith('48')) c = c.slice(2);
                    else if (c.length === 13 && c.startsWith('0048')) c = c.slice(4);
                    if (c.length !== 9) { o.push(`${imie}: BLEDNY NUMER`); continue; }
                    const s = `+48 ${c.slice(0, 3)} ${c.slice(3, 6)} ${c.slice(6)}`;
                    rozne.add(s);
                    o.push(`${imie}: ${s}`);
                }
                o.push(`Roznych numerow: ${rozne.size}`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    set<string> rozne;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string imie, numer, cyfry;
        ss >> imie;
        getline(ss >> ws, numer);
        for (char c : numer) {
            if (isdigit(c)) cyfry += c;
        }
        if (cyfry.size() == 11 && cyfry.substr(0, 2) == "48") cyfry = cyfry.substr(2);
        else if (cyfry.size() == 13 && cyfry.substr(0, 4) == "0048") cyfry = cyfry.substr(4);
        cout << imie << ": ";
        if (cyfry.size() != 9) {
            cout << "BLEDNY NUMER\n";
            continue;
        }
        string wynik = "+48 " + cyfry.substr(0, 3) + " " + cyfry.substr(3, 3) + " " + cyfry.substr(6, 3);
        rozne.insert(wynik);
        cout << wynik << "\n";
    }
    cout << "Roznych numerow: " << rozne.size() << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-pizza', krok: 9, level: 'latwe',
            title: 'Zamówienia pizzy',
            short: 'Ola: 2 margherita duza, 1 pepperoni mala — imię do dwukropka, pozycje po przecinkach, a każda pozycja to osobny mały strumień: ile, nazwa, rozmiar.',
            tags: ["getline(ss, pozycja, ',')", 'strumień na pozycję', 'map<string, vector<int>>'],
            statement: ['Pizzeria ma menu: każda pizza ma nazwę i trzy ceny w złotych — za małą, średnią i dużą. Zamówienia przychodzą w wierszach: imię, dwukropek i pozycje oddzielone przecinkami, a każda pozycja to liczba sztuk, nazwa pizzy i rozmiar (mala, srednia albo duza).',
                'Dla każdego zamówienia wypisz imię i kwotę do zapłaty. Na końcu wypisz sumę wszystkich zamówień i pizzę, której zamówiono najwięcej sztuk (przy remisie — pierwszą alfabetycznie).',
                "Menu wczytasz zwykłym cin, ale zamówienia — tylko wierszami: getline(ss, imie, ':'), a potem while (getline(ss, pozycja, ',')). Każdą pozycję czytaj z osobnego strumienia stringstream p(pozycja); p >> ile >> nazwa >> rozmiar; — spacje na brzegach pozycji nie przeszkadzają."],
            input_format: ['W pierwszym wierszu liczba pizz w menu m.', 'W każdym z m kolejnych wierszy nazwa pizzy i trzy ceny: mała, średnia, duża.', 'Potem wiersz z liczbą zamówień n i n wierszy z zamówieniami.'],
            output_format: ['n wierszy: imie: kwota zl.', 'Potem wiersze Razem: suma zl i Najczesciej zamawiana: nazwa (k szt.).'],
            constraints: ['1 ≤ m ≤ 20', 'ceny od 1 do 100', '1 ≤ n ≤ 1000', 'w zamówieniu od 1 do 10 pozycji, w pozycji od 1 do 20 sztuk', 'w zamówieniach są tylko pizze z menu'],
            examples: [{ input: '3\nmargherita 20 28 35\npepperoni 24 32 40\nhawajska 23 31 38\n3\nOla: 2 margherita duza, 1 pepperoni mala\nKuba: 1 hawajska srednia\nAla: 3 pepperoni duza,1 margherita mala', note: 'Ola płaci 2 · 35 + 24 = 94 zł, Kuba 31 zł, a Ala 3 · 40 + 20 = 140 zł. Razem 265 zł. Pepperoni zamówiono 4 sztuki, margherity 3, a hawajskiej 1.' }],
            hint: R`map<string, vector<int>> cena; cena[nazwa] = {mala, srednia, duza}; — a rozmiar zamień na numer: int k = (rozmiar == "mala" ? 0 : rozmiar == "srednia" ? 1 : 2);. Po cin >> n zrób cin.ignore(), żeby pierwszy getline nie wczytał pustej reszty wiersza z liczbą.`,
            tests: (r) => {
                const gen = (m, n, maxP, maxIle) => {
                    const menu = r.shuffle(PIZZE).slice(0, m).map((p) => { const a = r.int(15, 35), b = a + r.int(4, 10), c = b + r.int(4, 10); return [p, a, b, c]; });
                    const zam = Array.from({ length: n }, () => `${r.pick(IMIONA)}: ` + Array.from({ length: r.int(1, maxP) }, () => `${r.int(1, maxIle)} ${r.pick(menu)[0]} ${r.pick(['mala', 'srednia', 'duza'])}`).map((x, i) => (i && r() < 0.8 ? ' ' : '') + x).join(','));
                    return `${m}\n${menu.map((x) => x.join(' ')).join('\n')}\n${n}\n${zam.join('\n')}`;
                };
                return [gen(20, 1000, 5, 20), gen(3, 40, 10, 3), '1\nmargherita 1 1 1\n1\nAla: 1 margherita mala', '2\nfunghi 20 25 30\nwiejska 21 26 31\n2\nOla: 2 wiejska mala\nKuba: 1 funghi duza, 1 funghi mala', gen(8, 200, 3, 5)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 1, 20)) return 'dane';
                const m = Number(l[0]), menu = new Set();
                for (let i = 1; i <= m; i++) {
                    const t = (l[i] || '').match(/^([a-z]+) (\d+) (\d+) (\d+)$/);
                    if (!t || menu.has(t[1]) || ![t[2], t[3], t[4]].every((x) => calk(Number(x), 1, 100))) return 'dane';
                    menu.add(t[1]);
                }
                if (!czyN(l[m + 1] || '', 1, 1000)) return 'dane';
                const n = Number(l[m + 1]);
                if (l.length !== m + 2 + n) return 'dane';
                return l.slice(m + 2).every((w) => {
                    const t = w.match(/^[A-Za-z]+: (.*)$/);
                    if (!t) return false;
                    const poz = t[1].split(',');
                    return poz.length <= 10 && poz.every((p) => { const q = p.match(/^ ?(\d+) ([a-z]+) (mala|srednia|duza)$/); return q && calk(Number(q[1]), 1, 20) && menu.has(q[2]); });
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), m = Number(l[0]), cena = new Map();
                for (let i = 1; i <= m; i++) { const t = l[i].split(' '); cena.set(t[0], t.slice(1).map(Number)); }
                const ile = new Map(), o = [];
                let razem = 0;
                for (const w of l.slice(m + 2)) {
                    const i = w.indexOf(':');
                    let s = 0;
                    for (const p of w.slice(i + 1).split(',')) {
                        const [q, nz, rz] = slowaZ(p);
                        s += Number(q) * cena.get(nz)[rz === 'mala' ? 0 : rz === 'srednia' ? 1 : 2];
                        ile.set(nz, (ile.get(nz) || 0) + Number(q));
                    }
                    razem += s;
                    o.push(`${w.slice(0, i)}: ${s} zl`);
                }
                o.push(`Razem: ${razem} zl`);
                let naj = '', najK = 0;
                for (const [nz, k] of [...ile].sort((a, b) => cmp(a[0], b[0]))) if (k > najK) { najK = k; naj = nz; }
                o.push(`Najczesciej zamawiana: ${naj} (${najK} szt.)`);
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int m;
    cin >> m;
    map<string, vector<int>> cena;
    for (int i = 0; i < m; i++) {
        string nazwa;
        int a, b, c;
        cin >> nazwa >> a >> b >> c;
        cena[nazwa] = {a, b, c};
    }
    int n;
    cin >> n;
    cin.ignore();
    map<string, int> sztuk;
    long long razem = 0;
    for (int i = 0; i < n; i++) {
        string linia, imie, pozycja;
        getline(cin, linia);
        stringstream ss(linia);
        getline(ss, imie, ':');
        int suma = 0;
        while (getline(ss, pozycja, ',')) {
            stringstream p(pozycja);
            int ile;
            string nazwa, rozmiar;
            p >> ile >> nazwa >> rozmiar;
            int k = (rozmiar == "mala" ? 0 : rozmiar == "srednia" ? 1 : 2);
            suma += ile * cena[nazwa][k];
            sztuk[nazwa] += ile;
        }
        razem += suma;
        cout << imie << ": " << suma << " zl\n";
    }
    cout << "Razem: " << razem << " zl\n";
    string naj;
    int najIle = 0;
    for (auto &[nazwa, ile] : sztuk) {
        if (ile > najIle) {
            najIle = ile;
            naj = nazwa;
        }
    }
    cout << "Najczesciej zamawiana: " << naj << " (" << najIle << " szt.)\n";
    return 0;
}`,
        },
        // ================================================================ BAZA · średnie
        {
            id: 'ss-b-wersje', krok: 9, level: 'srednie',
            title: 'Numery wersji',
            short: 'Czy 1.10 to więcej niż 1.9? Tak — części wersji porównuje się jak liczby. Rozbij wersję getline-em do \'-\' i do kropek, a 2.0-beta postaw przed 2.0.',
            tags: ["getline(ss, numery, '-')", "getline(cz, czesc, '.')", 'klucz jako vector<int>'],
            statement: ['Programy mają numery wersji, takie jak 1.10.2, 2.0 albo 1.9. Wersja to od 1 do 4 liczb oddzielonych kropkami, a po nich może stać dopisek -alpha, -beta albo -rc (wersja testowa).',
                'Wersje porównuje się tak: najpierw kolejne liczby — jak liczby, nie jak napisy (1.10 jest nowsza niż 1.9), a brakujące liczby to zera (1.2 i 1.2.0 to ta sama wersja). Przy równych liczbach wersja testowa jest starsza od wersji bez dopisku, a dopiski idą w kolejności alpha, beta, rc.',
                'Wypisz wszystkie wersje od najstarszej do najnowszej — dokładnie tak, jak są zapisane w wejściu, a równe wersje w kolejności z wejścia. Na końcu wypisz, ile jest różnych wersji (1.2 i 1.2.0 to jedna wersja).',
                "Wersję rozbierz dwoma strumieniami: getline(ss, numery, '-') i getline(ss, dopisek) oddzielą dopisek, a pętla while (getline(cz, czesc, '.')) po strumieniu cz(numery) da kolejne liczby. Z liczb i numeru dopisku zrób vector<int> — wektory porównują się element po elemencie, więc sort zrobi resztę."],
            input_format: ['W pierwszym wierszu liczba wersji n.', 'W każdym z n kolejnych wierszy jedna wersja.'],
            output_format: ['n wierszy — wersje od najstarszej.', 'Ostatni wiersz: Roznych wersji: k.'],
            constraints: ['1 ≤ n ≤ 1000', 'każda liczba w wersji od 0 do 999, bez zer z przodu'],
            examples: [{ input: '7\n1.10.2\n1.9\n2.0\n1.10\n2.0.0-rc\n1.9.0\n2.0-beta', note: '1.9 i 1.9.0 to ta sama wersja, więc zostają w kolejności z wejścia. 1.10 jest nowsza od 1.9, bo 10 > 9. Wersje 2.0-beta i 2.0.0-rc to wersje testowe dwójki, więc stoją przed 2.0. Różnych wersji jest 6.' }],
            hint: R`vector<int> klucz(string w): po rozbiciu dopisz zera, aż liczb będzie 4, a na końcu numer dopisku: alpha 0, beta 1, rc 2, brak 3. Wersje trzymaj jako vector<pair<vector<int>, int>> par (klucz, numer wiersza) — sort po takich parach przy równych kluczach zostawi kolejność z wejścia. Różne wersje policzysz, porównując klucze sąsiadów po sortowaniu.`,
            tests: (r) => {
                const wersja = (maxV, pDop, pZero) => {
                    const cz = Array.from({ length: r.int(1, 4) }, () => r.int(0, maxV));
                    while (cz.length < 4 && r() < pZero) cz.push(0);
                    return cz.join('.') + (r() < pDop ? '-' + r.pick(['alpha', 'beta', 'rc']) : '');
                };
                const gen = (n, maxV, pDop, pZero) => `${n}\n` + Array.from({ length: n }, () => wersja(maxV, pDop, pZero)).join('\n');
                return [gen(1000, 999, 0.1, 0.2), gen(1000, 3, 0.25, 0.4), gen(30, 12, 0.3, 0.3), '1\n0', '4\n1.0\n1\n1.0.0.0\n1-rc', '5\n2.0-rc\n2.0-beta\n2.0-alpha\n2.0\n1.999.999.999'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                const C = '(0|[1-9]\\d{0,2})';
                const re = new RegExp(`^${C}(\\.${C}){0,3}(-(alpha|beta|rc))?$`);
                return l && l.every((w) => re.test(w)) ? null : 'dane';
            },
            solve: (inp) => {
                const klucz = (w) => {
                    const [num, dop = ''] = w.split('-');
                    const k = num.split('.').map(Number);
                    while (k.length < 4) k.push(0);
                    k.push(dop === 'alpha' ? 0 : dop === 'beta' ? 1 : dop === 'rc' ? 2 : 3);
                    return k;
                };
                const cmpK = (a, b) => { for (let j = 0; j < 5; j++) if (a.k[j] !== b.k[j]) return a.k[j] - b.k[j]; return 0; };
                const v = wiersze(inp).slice(1).map((w, i) => ({ w, k: klucz(w), i }));
                v.sort((a, b) => cmpK(a, b) || a.i - b.i);
                let rozne = 0;
                v.forEach((x, j) => { if (j === 0 || cmpK(v[j - 1], x) !== 0) rozne++; });
                return [...v.map((x) => x.w), `Roznych wersji: ${rozne}`].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
vector<int> klucz(string w) {
    stringstream ss(w);
    string numery, dopisek;
    getline(ss, numery, '-');
    getline(ss, dopisek);
    vector<int> k;
    stringstream cz(numery);
    string czesc;
    while (getline(cz, czesc, '.')) k.push_back(stoi(czesc));
    while (k.size() < 4) k.push_back(0);
    if (dopisek == "alpha") k.push_back(0);
    else if (dopisek == "beta") k.push_back(1);
    else if (dopisek == "rc") k.push_back(2);
    else k.push_back(3);
    return k;
}
int main() {
    int n;
    cin >> n;
    vector<string> w(n);
    vector<pair<vector<int>, int>> v(n);
    for (int i = 0; i < n; i++) {
        cin >> w[i];
        v[i] = {klucz(w[i]), i};
    }
    sort(v.begin(), v.end());
    int rozne = 0;
    for (int i = 0; i < n; i++) {
        cout << w[v[i].second] << "\n";
        if (i == 0 || v[i].first != v[i - 1].first) rozne++;
    }
    cout << "Roznych wersji: " << rozne << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-zawijanie', krok: 9, level: 'srednie',
            title: 'Zawijanie tekstu',
            short: 'Tekst z akapitami i bałaganem spacji ułóż w wiersze o szerokości co najwyżej W. Słowa daje while (ss >> s), a pusty wiersz kończy akapit.',
            tags: ['while (ss >> s)', 'wiersz bez słów = koniec akapitu', 'zachłanne pakowanie'],
            statement: ['Edytor tekstu zawija wiersze: słowa układa kolejno w wierszu, dopóki się mieszczą, a gdy kolejne słowo by się nie zmieściło, zaczyna nowy wiersz. Słowo to każdy ciąg znaków bez spacji (razem z przecinkami i kropkami).',
                'Dostajesz szerokość W i tekst. Akapity są oddzielone wierszami pustymi albo złożonymi z samych spacji, a wewnątrz akapitu słowa mogą być porozrzucane po wierszach i oddzielone dowolną liczbą spacji. Ułóż każdy akapit od nowa: w wierszu słowa oddzielone pojedynczą spacją, długość wiersza co najwyżej W. Słowo dłuższe niż W stoi samo w swoim wierszu.',
                'Między kolejnymi akapitami wypisz jeden pusty wiersz (nawet jeśli w wejściu było ich kilka).',
                'Każdy wiersz wejścia przepuść przez strumień: while (ss >> s) zbiera słowa do wektora bieżącego akapitu, a gdy wiersz nie dał ani jednego słowa — akapit się skończył i trzeba go wypisać.'],
            input_format: ['W pierwszym wierszu szerokość W.', 'Potem tekst aż do końca wejścia.'],
            output_format: ['Zawinięty tekst: akapity oddzielone jednym pustym wierszem.'],
            constraints: ['1 ≤ W ≤ 100', 'najwyżej 1000 wierszy tekstu, każdy do 200 znaków'],
            examples: [{ input: '20\nAla ma kota,   a kot ma Ale.\nKot jest bardzo\nduzy.\n\nDrugi akapit ma jedno slowo: konstantynopolitanczykowianeczka.', note: 'Do pierwszego wiersza mieści się Ala ma kota, a kot (18 znaków) — z „ma” byłoby 21. Pierwszy akapit zajmuje trzy wiersze. W drugim akapicie najdłuższe słowo ma 34 znaki, więc stoi samo.' }],
            hint: R`void wypiszAkapit(vector<string> &slowa, int W, bool &bylAkapit): string wiersz; dla każdego słowa — jeśli wiersz jest pusty, wiersz = s; jeśli wiersz.size() + 1 + s.size() <= W, dopisz spację i słowo; inaczej wypisz wiersz i zacznij nowy od s. Flaga bylAkapit mówi, czy przed akapitem wypisać pusty wiersz. Nie zapomnij wypisać ostatniego akapitu po pętli.`,
            tests: (r) => {
                const slowo = () => (r() < 0.85 ? r.pick(SLOWA) : r.word(r.int(1, 25))) + (r() < 0.1 ? r.pick([',', '.', '!', '?']) : '');
                const akapit = (ileW, maxS) => Array.from({ length: ileW }, () => (r() < 0.1 ? '  ' : '') + odstepy(r, Array.from({ length: r.int(1, maxS) }, slowo), 3)).join('\n');
                const gen = (W, ileA, ileW, maxS) => {
                    let s = `${W}\n${akapit(r.int(1, ileW), maxS)}`;
                    for (let i = 1; i < ileA; i++) s += r.pick(['\n\n', '\n\n', '\n\n\n', '\n  \n']) + akapit(r.int(1, ileW), maxS);
                    return s;
                };
                return [gen(20, 30, 6, 12), gen(1, 5, 3, 5), gen(100, 40, 8, 15), gen(60, 90, 9, 12), '5\nabcdefgh ab abc\nabcde', '10\n\n\nAla ma kota', gen(12, 60, 4, 8), gen(37, 1, 40, 10)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return czyN(l[0], 1, 100) && l.length <= 1001 && l.slice(1).every((w) => w.length <= 200 && /^[ -~]*$/.test(w)) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), W = Number(l[0]), o = [];
                let sl = [];
                const zamknij = () => {
                    if (!sl.length) return;
                    if (o.length) o.push('');
                    let w = '';
                    for (const s of sl) { if (!w) w = s; else if (w.length + 1 + s.length <= W) w += ' ' + s; else { o.push(w); w = s; } }
                    o.push(w);
                    sl = [];
                };
                for (const w of l.slice(1)) { const t = slowaZ(w); if (!t.length) zamknij(); else sl.push(...t); }
                zamknij();
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
void wypiszAkapit(vector<string> &slowa, int W, bool &bylAkapit) {
    if (slowa.empty()) return;
    if (bylAkapit) cout << "\n";
    bylAkapit = true;
    string wiersz;
    for (string &s : slowa) {
        if (wiersz.empty()) wiersz = s;
        else if ((int)(wiersz.size() + 1 + s.size()) <= W) wiersz += " " + s;
        else {
            cout << wiersz << "\n";
            wiersz = s;
        }
    }
    cout << wiersz << "\n";
    slowa.clear();
}
int main() {
    int W;
    cin >> W;
    cin.ignore();
    string linia, s;
    vector<string> slowa;
    bool bylAkapit = false;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int ile = 0;
        while (ss >> s) {
            slowa.push_back(s);
            ile++;
        }
        if (ile == 0) wypiszAkapit(slowa, W, bylAkapit);
    }
    wypiszAkapit(slowa, W, bylAkapit);
    return 0;
}`,
        },
        {
            id: 'ss-b-skrocone-liczby', krok: 9, level: 'srednie',
            title: 'Skrócone liczby: 1.5k i 2.3M',
            short: 'Wyświetlenia filmów zapisane jak 1.5k, 2.3M albo 850. Strumień na jednym słowie: liczba double, a za nią może być litera. Na końcu suma — znów w skrócie.',
            tags: ['stringstream na słowie', 'if (ss >> litera)', 'llround i obcinanie do 1 cyfry'],
            statement: ['Serwis z filmami pokazuje liczbę wyświetleń w skrócie: 1.5k to 1 500, 2.3M to 2 300 000, a 1.2B to 1 200 000 000 (k — tysiąc, M — milion, B — miliard). Liczba bez litery to zwykła liczba, na przykład 850 albo 120000.',
                'Każdy wiersz to tytuł filmu (jedno słowo) i liczba wyświetleń w takim zapisie. Wypisz filmy od najczęściej oglądanego (przy remisie alfabetycznie) z pełną liczbą wyświetleń. Na końcu wypisz sumę wszystkich wyświetleń w skrócie: liczba mniejsza od 1000 — bez zmian, a większa — podzielona przez największą jednostkę, która się w niej mieści (k, M albo B), z jedną cyfrą po kropce obciętą w dół (1999 to 1.9k), przy czym .0 się pomija (1000 to 1k, 1050 też 1k).',
                'Liczbę z jednego słowa wczytaj przez osobny strumień: stringstream ss(zapis); ss >> x; (x typu double), a potem if (ss >> litera) — jeśli się udało, mnożysz przez 1000, milion albo miliard. Iloczyn zaokrąglij funkcją llround, bo 2.3 · 1 000 000 w double to 2 299 999,9999…'],
            input_format: ['W pierwszym wierszu liczba filmów n.', 'W każdym z n kolejnych wierszy tytuł i liczba wyświetleń.'],
            output_format: ['n wierszy: tytuł i pełna liczba wyświetleń.', 'Ostatni wiersz: Razem: suma w skrócie.'],
            constraints: ['1 ≤ n ≤ 1000', 'tytuł ma od 1 do 15 małych liter i cyfr', 'liczba ma najwyżej 3 cyfry po kropce, a jej pełna wartość jest całkowita i nie przekracza 10¹⁰'],
            examples: [{ input: '5\nkoty 1.5k\ngotowanie 2.3M\nnauka 850\npodroze 1.2B\ngry 2.25M', note: 'Pełne liczby to 1500, 2 300 000, 850, 1 200 000 000 i 2 250 000. Suma 1 204 552 350 to 1.204… miliarda, więc po obcięciu do jednej cyfry: 1.2B.' }],
            hint: R`Skrót buduj w stringstream: wybierz jednostkę j (1000, 1000000 albo 1000000000) i literę, a potem out << v / j; long long d = v % j * 10 / j; if (d > 0) out << "." << d; out << litera;. Filmy trzymaj jako pary (-wyswietlenia, tytul) — sort ustawi je od największej liczby, a przy remisie alfabetycznie.`,
            tests: (r) => {
                const TYT = SLOWA.filter((w) => w.length >= 3 && w.length <= 9);
                const zapis = () => {
                    const j = r.pick(['', '', 'k', 'k', 'M', 'B']);
                    if (j === '') return String(r() < 0.7 ? r.int(0, 999) : r.int(1000, 999999));
                    let cale = j === 'B' ? r.int(0, 9) : r.int(0, 999);
                    const ileC = r.int(0, 3);
                    const ulamek = ileC ? r.word(ileC, '0123456789') : '';
                    if (cale === 0 && !/[1-9]/.test(ulamek)) cale = 1;
                    return `${cale}${ulamek ? '.' + ulamek : ''}${j}`;
                };
                const gen = (n) => `${n}\n` + Array.from({ length: n }, (_, i) => `${r.pick(TYT)}${i + 1} ${zapis()}`).join('\n');
                return [gen(1000), gen(20), '1\nfilm 999', '2\na 1k\nb 0.5k', '3\nx 999.99k\ny 0.01k\nz 1', '2\nhit 9.999B\nhit2 10B', '1\nzero 0', '4\na 1.05k\nb 2.3M\nc 999999\nd 1000000', '3\nb 1k\na 1000\nc 1.000k'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                const wart = (s) => { const m = s.match(/^(\d+)(?:\.(\d+))?([kMB])?$/); const mn = { k: 1e3, M: 1e6, B: 1e9 }[m[3]] || 1, fr = m[2] || ''; return Number(m[1]) * mn + (fr ? Number(fr) * mn / 10 ** fr.length : 0); };
                return l && l.every((w) => {
                    const m = w.match(/^[a-z0-9]{1,15} (\S+)$/);
                    if (!m || !(/^(0|[1-9]\d{0,9})$/.test(m[1]) || /^(0|[1-9]\d{0,2})(\.\d{1,3})?[kMB]$/.test(m[1]))) return false;
                    const v = wart(m[1]);
                    return Number.isInteger(v) && v <= 1e10;
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const wart = (s) => { const m = s.match(/^(\d+)(?:\.(\d+))?([kMB])?$/); const mn = { k: 1e3, M: 1e6, B: 1e9 }[m[3]] || 1, fr = m[2] || ''; return Number(m[1]) * mn + (fr ? Number(fr) * mn / 10 ** fr.length : 0); };
                const krotko = (v) => {
                    if (v < 1000) return String(v);
                    const [u, c] = v >= 1e9 ? [1e9, 'B'] : v >= 1e6 ? [1e6, 'M'] : [1e3, 'k'];
                    const d = Math.floor((v % u) * 10 / u);
                    return `${Math.floor(v / u)}${d ? '.' + d : ''}${c}`;
                };
                const f = wiersze(inp).slice(1).map((w) => { const [t, z] = w.split(' '); return { t, v: wart(z) }; });
                f.sort((a, b) => b.v - a.v || cmp(a.t, b.t));
                return [...f.map((x) => `${x.t} ${x.v}`), `Razem: ${krotko(suma(f.map((x) => x.v)))}`].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
string krotko(long long v) {
    if (v < 1000) return to_string(v);
    long long j = 1000;
    char litera = 'k';
    if (v >= 1000000000) {
        j = 1000000000;
        litera = 'B';
    } else if (v >= 1000000) {
        j = 1000000;
        litera = 'M';
    }
    stringstream out;
    out << v / j;
    long long d = v % j * 10 / j;
    if (d > 0) out << "." << d;
    out << litera;
    return out.str();
}
int main() {
    int n;
    cin >> n;
    vector<pair<long long, string>> filmy;
    long long razem = 0;
    for (int i = 0; i < n; i++) {
        string tytul, zapis;
        cin >> tytul >> zapis;
        stringstream ss(zapis);
        double x;
        char litera;
        ss >> x;
        double mnoznik = 1;
        if (ss >> litera) {
            if (litera == 'k') mnoznik = 1e3;
            else if (litera == 'M') mnoznik = 1e6;
            else mnoznik = 1e9;
        }
        long long w = llround(x * mnoznik);
        filmy.push_back({-w, tytul});
        razem += w;
    }
    sort(filmy.begin(), filmy.end());
    for (auto &[w, t] : filmy) cout << t << " " << -w << "\n";
    cout << "Razem: " << krotko(razem) << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-daty-w-roznych-formatach', krok: 9, level: 'srednie',
            title: 'Daty w różnych zapisach',
            short: 'Terminarz pisany przez kilka osób: 15.03.2024, 2024-03-15, 5/3/2024 i 5 marca 2024. Rozpoznaj zapis po pierwszym słowie, sprawdź datę i ułóż wydarzenia po kolei.',
            tags: ['zjadacze . / -', "find('-')", 'getline(ss >> ws, opis)'],
            statement: ['Klub prowadzi wspólny terminarz, ale każdy wpisuje daty po swojemu. Każdy wiersz to data i opis wydarzenia, a data jest zapisana na jeden z czterech sposobów: DD.MM.RRRR, DD/MM/RRRR (dzień i miesiąc mogą mieć jedną albo dwie cyfry), RRRR-MM-DD albo słownie: D miesiaca RRRR, na przykład 5 marca 2024 (nazwy miesięcy w dopełniaczu, bez polskich liter: stycznia, lutego, …, grudnia).',
                'Data jest błędna, gdy taki dzień nie istnieje: miesiąc spoza zakresu 1–12, dzień 0 albo większy niż liczba dni w miesiącu (luty ma 29 dni w latach przestępnych: podzielnych przez 4, ale nie przez 100, chyba że przez 400), albo nieznana nazwa miesiąca.',
                'Wypisz poprawne wydarzenia w kolejności dat (równe daty — w kolejności z wejścia) jako RRRR-MM-DD opis, a potem, w kolejności z wejścia, wydarzenia z błędną datą: BLEDNA DATA: opis.',
                "Zapis rozpoznasz po pierwszym słowie: jeśli zawiera '-', to RRRR-MM-DD; jeśli kropkę albo ukośnik — DD.MM.RRRR; w przeciwnym razie to dzień zapisany słownie i trzeba doczytać nazwę miesiąca i rok. Opis to reszta wiersza: getline(ss >> ws, opis)."],
            input_format: ['W pierwszym wierszu liczba wydarzeń n.', 'W każdym z n kolejnych wierszy data i opis.'],
            output_format: ['Poprawne wydarzenia: RRRR-MM-DD opis, w kolejności dat.', 'Potem wiersze BLEDNA DATA: opis.'],
            constraints: ['1 ≤ n ≤ 1000', 'rok od 1900 do 2100, zawsze czterema cyframi', 'opis to słowa z liter oddzielone pojedynczymi spacjami'],
            examples: [{ input: '6\n15.03.2024 konkurs informatyczny\n2024-03-01 zebranie klubu\n5 marca 2024 wycieczka do muzeum\n31/04/2024 mecz siatkowki\n29.02.2023 urodziny Kuby\n1/3/2024 zebranie rodzicow', note: 'Kwiecień ma 30 dni, a rok 2023 nie jest przestępny — te dwie daty są błędne. 1/3/2024 to ten sam dzień co 2024-03-01, więc oba zebrania stoją obok siebie w kolejności z wejścia.' }],
            hint: R`Dla RRRR-MM-DD: stringstream q(t); q >> r >> c >> m >> c >> d; — bez zjadacza c minus przed miesiącem zostałby wczytany jako znak liczby i 03 zamieniłoby się w −3! Do sortowania użyj par (r * 10000 + m * 100 + d, numer wiersza), a gotowe wiersze trzymaj w osobnym wektorze napisów.`,
            tests: (r) => {
                const OPISY = ['konkurs informatyczny', 'zebranie klubu', 'wycieczka do muzeum', 'mecz siatkowki', 'urodziny Kuby', 'zebranie rodzicow', 'olimpiada', 'sprawdzian', 'wyjazd na oboz', 'trening', 'koncert', 'dzien sportu', 'kino', 'warsztaty'];
                const zapis = (d, m, y, f) => {
                    if (f === 0) return `${r() < 0.7 ? pad2(d) : d}.${r() < 0.7 ? pad2(m) : m}.${y}`;
                    if (f === 1) return `${y}-${pad2(m)}-${pad2(d)}`;
                    if (f === 2) return `${r() < 0.5 ? pad2(d) : d}/${r() < 0.5 ? pad2(m) : m}/${y}`;
                    return `${d} ${MIESIACE[m - 1]} ${y}`;
                };
                const wpis = (pZle, r1, r2) => {
                    let [d, m, y] = losData(r, r1, r2);
                    let f = r.int(0, 3);
                    if (r() < pZle) {
                        const typ = r.int(0, 3);
                        if (typ === 0) { m = r.pick([4, 6, 9, 11]); d = 31; } else if (typ === 1) { m = 2; d = r.pick([30, 31]); } else if (typ === 2) { m = 2; d = 29; y = r.pick([2023, 2025, 1900, 2100, 2019]); } else { f = r.int(0, 2); if (r() < 0.5) m = r.pick([0, 13]); else d = r.pick([0, 32]); }
                    }
                    return `${zapis(d, m, y, f)} ${r.pick(OPISY)}`;
                };
                const gen = (n, pZle, r1, r2) => `${n}\n` + Array.from({ length: n }, () => wpis(pZle, r1, r2)).join('\n');
                return [gen(800, 0.1, 2020, 2026), gen(300, 0.2, 1990, 2030), gen(10, 0.3, 2024, 2024), '1\n29 lutego 2024 dzien przestepny', '3\n1.1.2000 a\n01/01/2000 b\n2000-01-01 c', '2\n31 kwietnia 2024 x\n00.10.2024 y', '2\n29.02.2000 rok przestepny\n29.02.1900 rok zwykly'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                const OP = '[A-Za-z]+(?: [A-Za-z]+)*';
                const re = [new RegExp(`^\\d{1,2}([./])\\d{1,2}\\1(\\d{4}) ${OP}$`), new RegExp(`^(\\d{4})-\\d{2}-\\d{2} ${OP}$`), new RegExp(`^\\d{1,2} [a-z]+ (\\d{4}) ${OP}$`)];
                return l && l.every((w) => { const m = re.map((x) => w.match(x)).find(Boolean); return m && calk(Number(m[m.length - 1]), 1900, 2100); }) ? null : 'dane';
            },
            solve: (inp) => {
                const MIES = new Map(MIESIACE.map((x, i) => [x, i + 1]));
                const ok = [], zle = [];
                for (const w of wiersze(inp).slice(1)) {
                    let t, d, m, y, opis;
                    if ((t = w.match(/^(\d+)[./](\d+)[./](\d+) +(.*)$/))) { d = +t[1]; m = +t[2]; y = +t[3]; opis = t[4]; } else if ((t = w.match(/^(\d+)-(\d+)-(\d+) +(.*)$/))) { y = +t[1]; m = +t[2]; d = +t[3]; opis = t[4]; } else { t = w.match(/^(\d+) +(\S+) +(\d+) +(.*)$/); d = +t[1]; m = MIES.get(t[2]) || 0; y = +t[3]; opis = t[4]; }
                    if (czyPoprawnaData(d, m, y)) ok.push({ k: y * 10000 + m * 100 + d, s: `${y}-${pad2(m)}-${pad2(d)} ${opis}` }); else zle.push(`BLEDNA DATA: ${opis}`);
                }
                ok.sort((a, b) => a.k - b.k);
                return [...ok.map((x) => x.s), ...zle].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int dniMiesiaca(int m, int r) {
    if (m == 2) return (r % 4 == 0 && r % 100 != 0) || r % 400 == 0 ? 29 : 28;
    if (m == 4 || m == 6 || m == 9 || m == 11) return 30;
    return 31;
}
int main() {
    vector<string> nazwy = {"stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "wrzesnia", "pazdziernika", "listopada", "grudnia"};
    int n;
    cin >> n;
    cin.ignore();
    vector<pair<int, int>> dobre;
    vector<string> tekst(n), zle;
    for (int i = 0; i < n; i++) {
        string linia, t, opis;
        getline(cin, linia);
        stringstream ss(linia);
        ss >> t;
        int d = 0, m = 0, r = 0;
        char c;
        if (t.find('-') != string::npos) {
            stringstream q(t);
            q >> r >> c >> m >> c >> d;
        } else if (t.find('.') != string::npos || t.find('/') != string::npos) {
            stringstream q(t);
            q >> d >> c >> m >> c >> r;
        } else {
            string nazwa;
            d = stoi(t);
            ss >> nazwa >> r;
            for (int k = 0; k < 12; k++) {
                if (nazwy[k] == nazwa) m = k + 1;
            }
        }
        getline(ss >> ws, opis);
        if (m < 1 || m > 12 || d < 1 || d > dniMiesiaca(m, r)) {
            zle.push_back("BLEDNA DATA: " + opis);
            continue;
        }
        stringstream out;
        out << r << "-" << setw(2) << setfill('0') << m << "-" << setw(2) << d << " " << opis;
        tekst[i] = out.str();
        dobre.push_back({r * 10000 + m * 100 + d, i});
    }
    sort(dobre.begin(), dobre.end());
    for (auto &p : dobre) cout << tekst[p.second] << "\n";
    for (string &s : zle) cout << s << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-adres-url', krok: 9, level: 'srednie',
            title: 'Adresy URL do porównania',
            short: 'HTTPS://Www.Example.com:443/szukaj?strona=2&q=koty#wyniki to ten sam adres co https://www.example.com/szukaj?q=koty&strona=2. Rozbierz adres getline-ami i złóż go w jednej postaci.',
            tags: ["getline(ss, adres, '#')", "getline(q, para, '&')", 'sort par klucz–wartość'],
            statement: ['Adres URL ma postać protokol://host[:port][sciezka][?parametry][#fragment]: protokół to http albo https, host — litery, cyfry, kropki i myślniki, port — liczba po dwukropku, ścieżka zaczyna się od /, parametry to pary klucz=wartosc oddzielone znakiem & (wartość bywa pusta), a fragment stoi po #. Części w nawiasach kwadratowych mogą nie wystąpić.',
                'Ten sam adres można zapisać na wiele sposobów. Sprowadź każdy adres do jednej postaci: protokół i host małymi literami (ścieżki i parametrów nie zmieniaj), port pomiń, gdy go nie było albo jest domyślny (80 dla http, 443 dla https), pusta ścieżka to /, parametry posortuj po kluczu, a przy równych kluczach po wartości (puste kawałki między && pomiń; bez parametrów — bez znaku ?), a fragment usuń.',
                'Wypisz każdy adres w tej postaci, a na końcu liczbę różnych adresów.',
                "Strumień i getline z różnymi separatorami rozbiorą adres kawałek po kawałku: getline(ss, protokol, ':') i dwa zjadacze ukośników, getline(ss, adres, '#') odcina fragment, getline(a, przed, '?') i getline(a, zapytanie) oddzielają parametry, a getline(hp, host, ':') i hp >> port — port."],
            input_format: ['W pierwszym wierszu liczba adresów n.', 'W każdym z n kolejnych wierszy jeden adres (bez spacji).'],
            output_format: ['n wierszy z adresami w jednej postaci.', 'Ostatni wiersz: Roznych adresow: k.'],
            constraints: ['1 ≤ n ≤ 500', 'adres ma najwyżej 200 znaków', 'port od 1 do 65535', 'klucze i wartości parametrów to litery, cyfry i _'],
            examples: [{ input: '5\nHTTPS://Www.Example.com:443/szukaj?strona=2&q=koty#wyniki\nhttps://www.example.com/szukaj?q=koty&strona=2\nhttp://Szkola.edu.pl:8080\nhttp://szkola.edu.pl:80/plan/Klasa1A?\nhttps://example.com/?b=2&a=1&&a=0', note: 'Dwa pierwsze adresy po ujednoliceniu są takie same. Port 8080 nie jest domyślny, więc zostaje, a 80 dla http znika. Pusty znak zapytania też znika. W ostatnim adresie a=0 idzie przed a=1. Różnych adresów są 4.' }],
            hint: R`Parametry zbieraj do vector<pair<string, string>>: while (getline(q, para, '&')) { if (para.empty()) continue; size_t r = para.find('='); pary.push_back({para.substr(0, r), para.substr(r + 1)}); } — sort par porównuje najpierw klucze, a potem wartości. Ujednolicone adresy wkładaj do set<string>.`,
            tests: (r) => {
                const HOSTY = ['www.example.com', 'szkola.edu.pl', 't-olimpians.com', 'api.mapy.pl', 'sklep.pl', 'localhost', 'forum.szachy.org', 'cdn.obrazki.net'];
                const SCIEZKI = ['', '', '/', '/szukaj', '/plan/Klasa1A', '/zadania/ss-b-wersje', '/a/b/c.html', '/index.html', '/Profil/Ustawienia', '/api/v2/uczniowie'];
                const KLUCZE = ['q', 'strona', 'id', 'sort', 'a', 'b', 'lang', 'x', 'ref'];
                const losCase = (s) => s.split('').map((c) => (r() < 0.25 ? c.toUpperCase() : c)).join('');
                const kanon = () => ({ prot: r.pick(['http', 'https']), host: r.pick(HOSTY), port: r() < 0.2 ? r.pick([8080, 3000, 8443, 81]) : 0, sc: r.pick(SCIEZKI), pary: Array.from({ length: r.int(0, 3) }, () => [r.pick(KLUCZE), r() < 0.15 ? '' : r.word(r.int(1, 5), 'abcdefghijklmnopqrstuvwxyz0123456789')]) });
                const zapisz = (k) => {
                    let s = losCase(k.prot) + '://' + losCase(k.host);
                    if (k.port) s += ':' + k.port; else if (r() < 0.3) s += ':' + (k.prot === 'http' ? 80 : 443);
                    s += k.sc === '' && r() < 0.5 ? '/' : k.sc;
                    const p = r.shuffle(k.pary).map(([a, b]) => `${a}=${b}`);
                    if (r() < 0.2) p.splice(r.int(0, p.length), 0, '');
                    if (p.length || r() < 0.2) s += '?' + p.join('&') + (r() < 0.1 ? '&' : '');
                    if (r() < 0.3) s += '#' + r.word(r.int(1, 8));
                    return s;
                };
                const gen = (n, pula) => { const K = Array.from({ length: pula }, kanon); return `${n}\n` + Array.from({ length: n }, () => zapisz(r.pick(K))).join('\n'); };
                return [gen(350, 120), gen(50, 5), '1\nhttp://a.pl', '3\nHTTPS://Www.Example.com:443/szukaj?strona=2&q=koty#wyniki\nhttps://www.example.com/szukaj?q=koty&strona=2\nhttps://www.example.com:444/szukaj?q=koty&strona=2', '2\nhttp://x.pl/?b=&a=1&a=0&&\nhttp://x.pl:80?a=0&b=&a=1', gen(20, 20), '2\nhttp://Host.pl#Sekcja\nHTTP://host.PL/?#'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 500);
                return l && l.every((w) => {
                    const m = w.match(/^[Hh][Tt][Tt][Pp]([Ss]?):\/\/[A-Za-z0-9.-]+(?::([1-9]\d{0,4}))?(\/[A-Za-z0-9\/._-]*)?(?:\?([A-Za-z0-9_=&]*))?(?:#[A-Za-z0-9_]*)?$/);
                    return m && w.length <= 200 && (!m[2] || Number(m[2]) <= 65535) && (m[4] || '').split('&').every((p) => p === '' || /^[A-Za-z0-9_]+=[A-Za-z0-9_]*$/.test(p));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const norm = (u) => {
                    const bezFr = u.split('#')[0];
                    const i = bezFr.indexOf('://'), prot = bezFr.slice(0, i).toLowerCase();
                    let reszta = bezFr.slice(i + 3), zap = '';
                    const q = reszta.indexOf('?');
                    if (q >= 0) { zap = reszta.slice(q + 1); reszta = reszta.slice(0, q); }
                    const s = reszta.indexOf('/');
                    const hp = s >= 0 ? reszta.slice(0, s) : reszta, sc = s >= 0 ? reszta.slice(s) : '/';
                    const [host, port] = hp.split(':');
                    const portS = port !== undefined && Number(port) !== (prot === 'http' ? 80 : 443) ? `:${Number(port)}` : '';
                    const pary = zap.split('&').filter(Boolean).map((p) => { const j = p.indexOf('='); return [p.slice(0, j), p.slice(j + 1)]; }).sort((a, b) => cmp(a[0], b[0]) || cmp(a[1], b[1]));
                    return `${prot}://${host.toLowerCase()}${portS}${sc}${pary.length ? '?' + pary.map(([k, v]) => `${k}=${v}`).join('&') : ''}`;
                };
                const o = wiersze(inp).slice(1).map(norm);
                return [...o, `Roznych adresow: ${new Set(o).size}`].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
string ujednolic(string url) {
    stringstream ss(url);
    string protokol, adres;
    char c;
    getline(ss, protokol, ':');
    ss >> c >> c;
    getline(ss, adres, '#');
    for (char &x : protokol) x = tolower(x);
    stringstream a(adres);
    string przed, zapytanie;
    getline(a, przed, '?');
    getline(a, zapytanie);
    size_t p = przed.find('/');
    string hostPort = przed.substr(0, p);
    string sciezka = (p == string::npos ? "/" : przed.substr(p));
    stringstream hp(hostPort);
    string host;
    int port = 0;
    getline(hp, host, ':');
    hp >> port;
    for (char &x : host) x = tolower(x);
    int domyslny = (protokol == "http" ? 80 : 443);
    string wynik = protokol + "://" + host;
    if (port != 0 && port != domyslny) wynik += ":" + to_string(port);
    wynik += sciezka;
    vector<pair<string, string>> pary;
    stringstream q(zapytanie);
    string para;
    while (getline(q, para, '&')) {
        if (para.empty()) continue;
        size_t r = para.find('=');
        pary.push_back({para.substr(0, r), para.substr(r + 1)});
    }
    sort(pary.begin(), pary.end());
    for (int i = 0; i < (int)pary.size(); i++) {
        wynik += (i == 0 ? "?" : "&");
        wynik += pary[i].first + "=" + pary[i].second;
    }
    return wynik;
}
int main() {
    int n;
    cin >> n;
    set<string> rozne;
    for (int i = 0; i < n; i++) {
        string url;
        cin >> url;
        string w = ujednolic(url);
        rozne.insert(w);
        cout << w << "\n";
    }
    cout << "Roznych adresow: " << rozne.size() << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-podsieci', krok: 9, level: 'srednie',
            title: 'Podsieci w szkolnej sieci',
            short: 'Sieci zapisane jak 10.1.2.0/24 i adresy do przypisania. Adres to cztery liczby ze zjadaczami kropek, a /24 to liczba po getline do ukośnika. Wygrywa najdokładniejsza sieć.',
            tags: ["getline(ss, adres, '/')", 'a >> kropka >> b …', 'maska z p jedynek'],
            statement: ['Adres IP to cztery liczby od 0 do 255 oddzielone kropkami — razem 32 bity: (a · 2²⁴) + (b · 2¹⁶) + (c · 2⁸) + d. Sieć zapisuje się jako adres/p: należą do niej wszystkie adresy, które mają takie same pierwsze p bitów jak adres sieci (pozostałe bity adresu sieci nie mają znaczenia). Na przykład do 10.1.0.0/16 należą adresy od 10.1.0.0 do 10.1.255.255, a do 0.0.0.0/0 — wszystkie.',
                'Szkolna sieć ma m nazwanych podsieci, które mogą na siebie nachodzić. Dla każdego z q adresów wypisz nazwę najdokładniejszej sieci, do której należy — tej z największym p (przy remisie — wcześniejszej w wejściu) — albo BRAK, gdy nie należy do żadnej.',
                "Sieć wczytaj jako słowo i rozbierz strumieniem: getline(ss, adres, '/') da adres, a ss >> p — długość. Adres zamień na liczbę zjadaczami kropek: a >> kropka >> b >> kropka >> c >> kropka >> d. Maska to p jedynek z lewej strony 32 bitów, a adres x należy do sieci, gdy (x & maska) == (siec & maska)."],
            input_format: ['W pierwszym wierszu liczba sieci m.', 'W każdym z m kolejnych wierszy sieć adres/p i jej nazwa.', 'Potem wiersz z liczbą q i q wierszy z adresami.'],
            output_format: ['q wierszy: nazwa sieci albo BRAK.'],
            constraints: ['1 ≤ m ≤ 100', '1 ≤ q ≤ 2000', '0 ≤ p ≤ 32', 'liczby w adresach bez zer z przodu', 'nazwy sieci to słowa z małych liter'],
            examples: [{ input: '4\n10.0.0.0/8 szkola\n10.1.0.0/16 pracownia\n10.1.2.0/24 serwerownia\n192.168.1.77/24 dom\n5\n10.1.2.3\n10.1.7.200\n10.200.0.1\n192.168.1.5\n8.8.8.8', note: 'Adres 10.1.2.3 należy do trzech sieci, a najdokładniejsza jest serwerownia (/24). 10.1.7.200 nie pasuje do 10.1.2.0/24, ale pasuje do pracowni. W sieci dom liczą się tylko pierwsze 24 bity, więc 192.168.1.5 do niej należy. 8.8.8.8 nie należy do żadnej.' }],
            hint: R`Liczby trzymaj w long long: (a << 24) | (b << 16) | (c << 8) | d. Maskę zbuduj pętlą: for (int i = 0; i < p; i++) maska |= 1LL << (31 - i); — dla p = 0 zostanie zerem i pasować będzie każdy adres. Adres sieci od razu przytnij: siec = adres & maska.`,
            tests: (r) => {
                const ipS = (x) => [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join('.');
                const maska = (p) => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
                const NAZWY = ['szkola', 'pracownia', 'serwerownia', 'biblioteka', 'sekretariat', 'goscie', 'nauczyciele', 'drukarki', 'kamery', 'internat', 'sala', 'wifi', 'lab', 'magazyn', 'sportowa'];
                const los32 = () => r.int(0, 2 ** 32 - 1);
                const gen = (m, q, pTraf, zZerem) => {
                    const sieci = [];
                    if (zZerem) sieci.push({ net: 0, p: 0, zapis: '0.0.0.0/0', nazwa: 'internet' });
                    while (sieci.length < m) {
                        let net, p;
                        if (sieci.length && r() < 0.6) { const s = r.pick(sieci); p = Math.min(32, s.p + r.int(1, 12)); net = ((s.net | (los32() & ~maska(s.p))) & maska(p)) >>> 0; } else { p = r.pick([8, 12, 16, 20, 24]); net = (los32() & maska(p)) >>> 0; }
                        const zapis = p < 32 && r() < 0.15 ? ((net | (los32() & ~maska(p))) >>> 0) : net;
                        sieci.push({ net, p, zapis: `${ipS(zapis)}/${p}`, nazwa: r.pick(NAZWY) });
                    }
                    const adresy = Array.from({ length: q }, () => { if (r() < pTraf) { const s = r.pick(sieci); return ipS((s.net | (los32() & ~maska(s.p))) >>> 0); } return ipS(los32()); });
                    return `${m}\n${sieci.map((s) => `${s.zapis} ${s.nazwa}`).join('\n')}\n${q}\n${adresy.join('\n')}`;
                };
                return [gen(100, 2000, 0.7, false), gen(100, 2000, 0.5, true), gen(4, 30, 0.6, false), '1\n0.0.0.0/0 wszystko\n2\n1.2.3.4\n255.255.255.255', '2\n10.0.0.1/32 jeden\n10.0.0.0/31 dwa\n3\n10.0.0.1\n10.0.0.0\n10.0.0.2', '2\n10.0.0.0/8 a\n10.9.9.9/8 b\n1\n10.20.30.40'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                const IP = '(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})';
                const ok4 = (m) => [m[1], m[2], m[3], m[4]].every((x) => calk(Number(x), 0, 255) && (x === '0' || x[0] !== '0'));
                if (!czyN(l[0], 1, 100)) return 'dane';
                const m = Number(l[0]);
                for (let i = 1; i <= m; i++) { const t = (l[i] || '').match(new RegExp(`^${IP}/(\\d{1,2}) [a-z]{1,20}$`)); if (!t || !ok4(t) || !calk(Number(t[5]), 0, 32)) return 'dane'; }
                if (!czyN(l[m + 1] || '', 1, 2000)) return 'dane';
                const q = Number(l[m + 1]);
                return l.length === m + 2 + q && l.slice(m + 2).every((w) => { const t = w.match(new RegExp(`^${IP}$`)); return t && ok4(t); }) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), m = Number(l[0]);
                const ipN = (s) => s.split('.').reduce((a, x) => a * 256 + Number(x), 0);
                const maska = (p) => (p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0);
                const sieci = l.slice(1, m + 1).map((w) => { const [a, nazwa] = w.split(' '); const [ip, p] = a.split('/'); return { net: ipN(ip), p: Number(p), nazwa }; });
                return l.slice(m + 2).map((w) => {
                    const x = ipN(w);
                    let best = null;
                    for (const s of sieci) { const mk = maska(s.p); if (((x & mk) >>> 0) === ((s.net & mk) >>> 0) && (!best || s.p > best.p)) best = s; }
                    return best ? best.nazwa : 'BRAK';
                }).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
long long naLiczbe(string adres) {
    stringstream ss(adres);
    long long a, b, c, d;
    char kropka;
    ss >> a >> kropka >> b >> kropka >> c >> kropka >> d;
    return (a << 24) | (b << 16) | (c << 8) | d;
}
long long maska(int p) {
    long long m = 0;
    for (int i = 0; i < p; i++) m |= 1LL << (31 - i);
    return m;
}
int main() {
    int m;
    cin >> m;
    vector<long long> siec(m), mk(m);
    vector<int> dlugosc(m);
    vector<string> nazwa(m);
    for (int i = 0; i < m; i++) {
        string zapis, adres;
        cin >> zapis >> nazwa[i];
        stringstream ss(zapis);
        getline(ss, adres, '/');
        ss >> dlugosc[i];
        mk[i] = maska(dlugosc[i]);
        siec[i] = naLiczbe(adres) & mk[i];
    }
    int q;
    cin >> q;
    for (int j = 0; j < q; j++) {
        string adres;
        cin >> adres;
        long long x = naLiczbe(adres);
        int najlepsza = -1;
        for (int i = 0; i < m; i++) {
            if ((x & mk[i]) == siec[i] && (najlepsza == -1 || dlugosc[i] > dlugosc[najlepsza])) najlepsza = i;
        }
        if (najlepsza == -1) cout << "BRAK\n";
        else cout << nazwa[najlepsza] << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-sortowanie-naturalne', krok: 9, level: 'srednie',
            title: 'Sortowanie naturalne',
            short: 'plik2.txt przed plik10.txt, choć zwykłe sortowanie robi odwrotnie. peek() mówi, czy dalej stoi cyfra — wtedy ss >> x zjada całą liczbę, inaczej get() bierze jeden znak.',
            tags: ['ss.peek() i ss.get()', 'ss >> x tylko przed cyfrą', 'klucz z par (rodzaj, wartość)'],
            statement: ['Zwykłe sortowanie napisów stawia plik10.txt przed plik2.txt, bo porównuje znak po znaku, a 1 < 2. Ludzie wolą sortowanie naturalne: ciągi cyfr porównuje się jak liczby.',
                'Podziel każdą nazwę na kawałki: każdy ciąg kolejnych cyfr to jedna liczba, a każdy inny znak (litera, spacja, kropka…) to osobny kawałek. Dwie nazwy porównuj kawałek po kawałku: liczby — według wartości, znaki — według kodu ASCII (wielkie litery przed małymi), a liczba jest zawsze przed znakiem. Jeśli jedna nazwa to początek drugiej (kawałek po kawałku), krótsza idzie pierwsza. Gdy wszystkie kawałki są równe (np. a01 i a1), rozstrzyga zwykłe porównanie napisów.',
                'Posortuj nazwy naturalnie i wypisz je.',
                'Kawałki najprościej wyjmować ze strumienia: dopóki ss.peek() != EOF — jeśli isdigit(ss.peek()), wczytaj ss >> x (long long zje całą liczbę, także z zerami z przodu), a w przeciwnym razie weź jeden znak przez ss.get(). Uwaga: >> pomija spacje, więc używaj go tylko wtedy, gdy na pewno stoi cyfra.'],
            input_format: ['W pierwszym wierszu liczba nazw n.', 'W każdym z n kolejnych wierszy jedna nazwa (może zawierać spacje).'],
            output_format: ['n wierszy — nazwy posortowane naturalnie.'],
            constraints: ['1 ≤ n ≤ 1000', 'nazwa ma od 1 do 50 znaków: litery, cyfry, spacje oraz . _ - ( )', 'nazwa nie zaczyna się ani nie kończy spacją', 'każdy ciąg cyfr ma najwyżej 18 cyfr'],
            examples: [{ input: '8\nplik10.txt\nplik2.txt\nplik1.txt\nPlik3.txt\nrozdzial 12\nrozdzial 2a\nrozdzial 2\nplik01.txt', note: 'P ma mniejszy kod niż p, więc Plik3.txt jest pierwszy. plik01.txt i plik1.txt mają te same kawałki (01 to liczba 1) — rozstrzyga zwykłe porównanie, w którym 0 < 1. rozdzial 2 to początek rozdzial 2a, a 2 < 12.' }],
            hint: R`Klucz nazwy to vector<pair<int, long long>>: liczba to para {0, x}, znak to para {1, kod znaku}. Wektory par porównują się element po elemencie, a krótszy początek wypada wcześniej — dokładnie tak, jak w treści. Posortuj vector<pair<vector<pair<int, long long>>, string>> — drugi element rozstrzygnie remis zwykłym porównaniem napisów.`,
            tests: (r) => {
                const PRE = ['plik', 'Plik', 'zdjecie', 'IMG_', 'rozdzial ', 'Lekcja ', 'v', 'odcinek-', 'a', 'x', 'Zadanie_', 'mapa', 'Mapa (', 'test'];
                const SUF = ['.txt', '.jpg', 'a', 'b', '', '', '.part2', ' (kopia)', '.tar.gz', '_v2', ')'];
                const nazwa = (maxD) => {
                    let s = r.pick(PRE) + r.word(r.int(1, maxD), '0123456789');
                    if (r() < 0.3) s += '.' + r.word(r.int(1, 2), '0123456789');
                    return s + r.pick(SUF);
                };
                const gen = (n, maxD) => `${n}\n` + Array.from({ length: n }, () => nazwa(maxD)).join('\n');
                return [gen(1000, 3), gen(200, 18), gen(30, 2), '3\na\na1\nA', '4\nx000\nx0\nx00\nx', '2\nbig999999999999999999\nbig1000000000000000', '5\n1\n10\n9a\n-5\n_5'];
            },
            check: (inp) => {
                const l = zN(inp, 1, 1000);
                return l && l.every((w) => /^[A-Za-z0-9._()-]([A-Za-z0-9 ._()-]{0,48}[A-Za-z0-9._()-])?$/.test(w) && (w.match(/\d+/g) || []).every((d) => d.length <= 18)) ? null : 'dane';
            },
            solve: (inp) => {
                const klucz = (s) => s.match(/\d+|\D/g).map((t) => (/\d/.test(t[0]) ? [0, BigInt(t)] : [1, BigInt(t.charCodeAt(0))]));
                const cmpK = (a, b) => {
                    for (let i = 0; i < Math.min(a.length, b.length); i++) {
                        if (a[i][0] !== b[i][0]) return a[i][0] - b[i][0];
                        if (a[i][1] !== b[i][1]) return a[i][1] < b[i][1] ? -1 : 1;
                    }
                    return a.length - b.length;
                };
                const v = wiersze(inp).slice(1).map((s) => ({ s, k: klucz(s) }));
                v.sort((a, b) => cmpK(a.k, b.k) || cmp(a.s, b.s));
                return v.map((x) => x.s).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
vector<pair<int, long long>> klucz(const string &s) {
    stringstream ss(s);
    vector<pair<int, long long>> k;
    while (ss.peek() != EOF) {
        if (isdigit(ss.peek())) {
            long long x;
            ss >> x;
            k.push_back({0, x});
        } else {
            char c = ss.get();
            k.push_back({1, c});
        }
    }
    return k;
}
int main() {
    int n;
    cin >> n;
    cin.ignore();
    vector<pair<vector<pair<int, long long>>, string>> v(n);
    for (int i = 0; i < n; i++) {
        getline(cin, v[i].second);
        v[i].first = klucz(v[i].second);
    }
    sort(v.begin(), v.end());
    for (auto &p : v) cout << p.second << "\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-formularz', krok: 9, level: 'srednie',
            title: 'Formularz do sprawdzenia',
            short: 'Formularze zgłoszeń: imie, wiek, email, kod i data. Każde pole ma swoją regułę — wiek musi być liczbą „do końca” (t >> x && !(t >> c)), data musi istnieć. Wypisz złe pola.',
            tags: ["getline(ss, pole, ':')", 't >> x && !(t >> c)', 'map<string, string>'],
            statement: ['Uczniowie zgłaszają się na obóz przez formularz. Każdy formularz to pięć wierszy pole: wartosc z polami imie, wiek, email, kod i data (każde dokładnie raz, w dowolnej kolejności), a formularze są oddzielone wierszem ---. Wartość to reszta wiersza po dwukropku i spacji — może być pusta albo zawierać spacje.',
                'Reguły: imie — jedno słowo z liter alfabetu łacińskiego, od 2 do 20 znaków, pierwsza litera wielka, pozostałe małe. wiek — liczba całkowita od 1 do 120, i to cała wartość: strumień musi wczytać liczbę i nic po niej nie może zostać (t >> x && !(t >> c) — więc +12 i 007 są dobre, a 12a, 3.5 i 1 2 — złe). email — bez spacji, dokładnie jeden znak @, przed nim co najmniej jeden znak, a po nim co najmniej jedna kropka, która nie stoi ani na początku, ani na końcu części po @. kod — dokładnie postać DD-DDD (cyfry). data — dokładnie postać DD.MM.RRRR, dzień, który istnieje, i rok od 1900 do 2025.',
                'Dla każdego formularza wypisz Formularz k: OK albo Formularz k: bledne pola: i listę złych pól w kolejności imie, wiek, email, kod, data, oddzielonych przecinkami i spacjami.',
                "Wiersz rozbierz przez getline(ss, pole, ':') i getline(ss >> ws, wartosc), a pola formularza zbieraj w map<string, string>. Wiersz --- (albo koniec wejścia) zamyka formularz."],
            input_format: ['Formularze aż do końca wejścia: po pięć wierszy pole: wartosc, oddzielone wierszami ---.'],
            output_format: ['Dla każdego formularza: Formularz k: OK albo Formularz k: bledne pola: lista.'],
            constraints: ['od 1 do 300 formularzy', 'wartości składają się ze znaków ASCII i nie kończą się spacją'],
            examples: [{ input: 'imie: Ala\nwiek: 12\nemail: ala@szkola.pl\nkod: 30-001\ndata: 15.03.2013\n---\nwiek: 12a\nimie: kuba\ndata: 31.04.2012\nkod: 30-001\nemail: kuba@szkola.pl\n---\nimie: Ola\nemail: ola@pl\nwiek: +9\nkod: 3-0001\ndata: 29.02.2016', note: 'Pierwszy formularz jest poprawny. W drugim wiek ma literę na końcu, imię zaczyna się małą literą, a kwiecień ma 30 dni. W trzecim po @ nie ma kropki, a kod ma złą postać; +9 to dobra liczba, a rok 2016 jest przestępny.' }],
            hint: R`Napisz pięć funkcji bool — po jednej na pole. Wiek: stringstream t(w); int x; char c; return (t >> x) && !(t >> c) && x >= 1 && x <= 120;. Data: najpierw sprawdź długość 10, kropki na pozycjach 2 i 5 i cyfry na pozostałych, potem wczytaj d, m i r zjadaczami i sprawdź dni miesiąca. Formularz sprawdzaj funkcją, która dostaje mapę pól i numer formularza.`,
            tests: (r) => {
                const POPRAWNE = {
                    imie: () => r.pick(IMIONA),
                    wiek: () => { const x = String(r.int(1, 120)); return r() < 0.1 ? '+' + x : r() < 0.1 ? '0' + x : x; },
                    email: () => `${r.pick(IMIONA).toLowerCase()}${r.pick(['', '.', '_', '2'])}${r.pick(NAZWISKA).toLowerCase()}@${r.pick(['szkola.edu.pl', 'poczta.pl', 'klub.org', 'mail.com', 'a.b.c.pl'])}`,
                    kod: () => `${pad2(r.int(0, 99))}-${String(r.int(0, 999)).padStart(3, '0')}`,
                    data: () => { const [d, m, y] = losData(r, 1950, 2025); return `${pad2(d)}.${pad2(m)}.${y}`; },
                };
                const ZLE = {
                    imie: ['jan', 'JAN', 'J', 'Jan Maria', 'Jan3', '', 'ANNA', 'a', 'Ola-Ela', 'MaksymilianAleksandra', 'K2'],
                    wiek: ['0', '121', '-5', '12a', 'a12', '3.5', '1 2', '', '99999999999', '1e2', 'dwanascie', '200', '12,5'],
                    email: ['jan.kowalski', 'jan@@x.pl', '@x.pl', 'jan@x', 'jan@.pl', 'jan@x.', 'jan kowalski@x.pl', 'a@b@c.pl', '', 'ala@', 'ala@pl.'],
                    kod: ['30001', '30-01', '3a-001', '30-0011', '30 001', '-30001', '300-01', '', 'ab-cde', '30-00a'],
                    data: ['31.04.2010', '29.02.2011', '1.1.2000', '15-03-2010', '15.13.2010', '00.10.2010', '15.03.1899', '15.03.2026', '30.02.2012', '', '15.03.10', '32.01.2000'],
                };
                const POLA = ['imie', 'wiek', 'email', 'kod', 'data'];
                const formularz = (pZle) => r.shuffle(POLA).map((p) => { const w = r() < pZle ? r.pick(ZLE[p]) : POPRAWNE[p](); return `${p}:${w ? ' ' + w : ''}`; }).join('\n');
                const gen = (n, pZle) => Array.from({ length: n }, () => formularz(pZle)).join('\n---\n');
                return [gen(300, 0.15), gen(40, 0.5), gen(1, 0), 'imie: Zo\nwiek: 120\nemail: a@b.c\nkod: 00-000\ndata: 29.02.2000', 'data: 01.01.1900\nkod: 99-999\nemail: x.y@z.pl\nwiek: 1\nimie: Bogumila\n---\nimie:\nwiek:\nemail:\nkod:\ndata:', gen(10, 0.3)];
            },
            check: (inp) => {
                const f = inp.split('\n---\n');
                return f.length <= 300 && f.every((x) => {
                    const l = x.split('\n');
                    if (l.length !== 5) return false;
                    const pola = l.map((w) => { const m = w.match(/^(imie|wiek|email|kod|data):(?: ([!-~](?:[ -~]*[!-~])?))?$/); return m ? m[1] : null; });
                    return pola.every(Boolean) && new Set(pola).size === 5;
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const spr = {
                    imie: (w) => /^[A-Z][a-z]{1,19}$/.test(w),
                    wiek: (w) => P.czyInt(w) && calk(Number(w), 1, 120),
                    email: (w) => { const a = w.split('@'); if (a.length !== 2 || !a[0] || w.includes(' ')) return false; const d = a[1]; return d.includes('.') && d[0] !== '.' && d[d.length - 1] !== '.'; },
                    kod: (w) => /^\d\d-\d\d\d$/.test(w),
                    data: (w) => { const m = w.match(/^(\d\d)\.(\d\d)\.(\d{4})$/); return !!m && calk(Number(m[3]), 1900, 2025) && czyPoprawnaData(Number(m[1]), Number(m[2]), Number(m[3])); },
                };
                return inp.split('\n---\n').map((x, i) => {
                    const pola = {};
                    for (const w of x.split('\n')) { const j = w.indexOf(':'); pola[w.slice(0, j)] = w.slice(j + 1).replace(/^ +/, ''); }
                    const zle = ['imie', 'wiek', 'email', 'kod', 'data'].filter((p) => !spr[p](pola[p]));
                    return `Formularz ${i + 1}: ${zle.length ? 'bledne pola: ' + zle.join(', ') : 'OK'}`;
                }).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
bool dobreImie(const string &w) {
    if (w.size() < 2 || w.size() > 20 || !isupper(w[0])) return false;
    for (int i = 1; i < (int)w.size(); i++) {
        if (!islower(w[i])) return false;
    }
    return true;
}
bool dobryWiek(const string &w) {
    stringstream t(w);
    int x;
    char c;
    return (t >> x) && !(t >> c) && x >= 1 && x <= 120;
}
bool dobryEmail(const string &w) {
    if (count(w.begin(), w.end(), '@') != 1 || w.find(' ') != string::npos) return false;
    size_t p = w.find('@');
    string przed = w.substr(0, p), domena = w.substr(p + 1);
    return !przed.empty() && domena.find('.') != string::npos && domena[0] != '.' && domena.back() != '.';
}
bool dobryKod(const string &w) {
    if (w.size() != 6 || w[2] != '-') return false;
    for (int i = 0; i < 6; i++) {
        if (i != 2 && !isdigit(w[i])) return false;
    }
    return true;
}
bool dobraData(const string &w) {
    if (w.size() != 10 || w[2] != '.' || w[5] != '.') return false;
    for (int i = 0; i < 10; i++) {
        if (i != 2 && i != 5 && !isdigit(w[i])) return false;
    }
    stringstream t(w);
    int d, m, r;
    char c;
    t >> d >> c >> m >> c >> r;
    if (r < 1900 || r > 2025 || m < 1 || m > 12 || d < 1) return false;
    int dni = 31;
    if (m == 4 || m == 6 || m == 9 || m == 11) dni = 30;
    if (m == 2) dni = ((r % 4 == 0 && r % 100 != 0) || r % 400 == 0) ? 29 : 28;
    return d <= dni;
}
void sprawdz(map<string, string> &pola, int nr) {
    vector<string> zle;
    if (!dobreImie(pola["imie"])) zle.push_back("imie");
    if (!dobryWiek(pola["wiek"])) zle.push_back("wiek");
    if (!dobryEmail(pola["email"])) zle.push_back("email");
    if (!dobryKod(pola["kod"])) zle.push_back("kod");
    if (!dobraData(pola["data"])) zle.push_back("data");
    cout << "Formularz " << nr << ": ";
    if (zle.empty()) {
        cout << "OK\n";
        return;
    }
    cout << "bledne pola: ";
    for (int i = 0; i < (int)zle.size(); i++) {
        if (i > 0) cout << ", ";
        cout << zle[i];
    }
    cout << "\n";
}
int main() {
    string linia;
    map<string, string> pola;
    int nr = 0;
    while (getline(cin, linia)) {
        if (linia == "---") {
            sprawdz(pola, ++nr);
            pola.clear();
            continue;
        }
        stringstream ss(linia);
        string pole, wartosc;
        getline(ss, pole, ':');
        getline(ss >> ws, wartosc);
        pola[pole] = wartosc;
    }
    sprawdz(pola, ++nr);
    return 0;
}`,
        },
        {
            id: 'ss-b-csv-na-json', krok: 9, level: 'srednie',
            title: 'CSV na JSON',
            short: 'Tabela w CSV ma zamienić się w tablicę obiektów JSON. Liczby bez cudzysłowów, napisy w cudzysłowach, puste i brakujące pola jako null — a ostatni przecinek nie daje pola.',
            tags: ["getline(ss, pole, ',')", 'czy pole to liczba: t >> x && !(t >> c)', 'budowanie napisu'],
            statement: ['Program dostaje tabelę w formacie CSV: pierwszy wiersz to nazwy kolumn, a każdy kolejny — jeden rekord, z polami oddzielonymi przecinkami. Pola nie zawierają cudzysłowów ani przecinków, a na brzegach pól nie ma spacji. Rekord może mieć mniej pól niż nagłówek — brakujące pola na końcu są puste.',
                'Zamień tabelę na JSON: w pierwszym wierszu [, w ostatnim ], a pomiędzy każdy rekord w osobnym wierszu, wcięty dwiema spacjami: {"kolumna": wartosc, "kolumna": wartosc} — pary oddzielone przecinkiem i spacją, a po każdym obiekcie oprócz ostatniego przecinek. Wartość to null, gdy pole jest puste albo go brak; liczba wypisana dokładnie tak jak w wejściu, gdy strumień wczyta z pola liczbę double i nic po niej nie zostanie; w pozostałych przypadkach napis w cudzysłowach.',
                "Uwaga na getline(ss, pole, ','): przecinek na samym końcu wiersza nie daje pustego pola — po prostu pól jest mniej. Dlatego brakujące pola licz po indeksie: pole j istnieje tylko wtedy, gdy j < pola.size().",
                'Liczby w danych mają zwykłą postać, na przykład 12, -3, 4.75 albo 0.5 (bez znaku +, bez zer z przodu i bez zapisu 1e5).'],
            input_format: ['W pierwszym wierszu nazwy kolumn oddzielone przecinkami.', 'Potem rekordy aż do końca wejścia (może ich nie być wcale).'],
            output_format: ['Tablica obiektów JSON w opisanej postaci.'],
            constraints: ['od 1 do 10 kolumn o nazwach z małych liter', 'najwyżej 200 rekordów', 'pola mają najwyżej 20 znaków: litery, cyfry, spacje, kropki i minusy'],
            examples: [{ input: 'imie,wiek,miasto,srednia\nAla,12,Krakow,4.75\nOla,,Zielona Gora,5\nKuba,13\nIga,abc,Hel,-0.5', note: 'Ola nie podała wieku — puste pole to null. Kuba ma tylko dwa pola, więc miasto i średnia to null. Napis abc nie jest liczbą, więc stoi w cudzysłowach, a -0.5 jest liczbą.' }],
            hint: R`bool czyLiczba(string s) { stringstream t(s); double x; char c; return (t >> x) && !(t >> c); }. Obiekt składaj w string: obj += "\"" + naglowek[j] + "\": "; — a potem null, samo pole albo pole w cudzysłowach. Obiekty zbierz do wektora, żeby wiedzieć, po którym nie stawiać przecinka.`,
            tests: (r) => {
                const KOL = { imie: 'imie', wiek: 'int', miasto: 'miasto', srednia: 'dec', klasa: 'mix', punkty: 'int', uwagi: 'mix', id: 'int', wzrost: 'dec', kod: 'mix' };
                const wartosc = (typ, pPuste) => {
                    if (r() < pPuste) return '';
                    if (typ === 'imie') return r.pick(IMIONA);
                    if (typ === 'int') return String(r.int(-50, 2000));
                    if (typ === 'dec') return `${r() < 0.2 ? '-' : ''}${r.int(0, 99)}.${r.word(r.int(1, 3), '0123456789')}`;
                    if (typ === 'miasto') return r.pick(MIASTA);
                    return r.pick(['abc', '12abc', 'a12', '1.2.3', '12-3', 'brak', 'x y', 'tak', 'nie', String(r.int(0, 9)), '3a', 'IIa', '-', '7.5.']);
                };
                const gen = (n, k, pPuste, pKrotki) => {
                    const nag = r.shuffle(Object.keys(KOL)).slice(0, k);
                    const w = Array.from({ length: n }, () => {
                        let f = nag.map((c) => wartosc(KOL[c], pPuste));
                        if (r() < pKrotki) f = f.slice(0, r.int(1, k));
                        if (f.join(',') === '') f[0] = r.pick(IMIONA);
                        return f.join(',');
                    });
                    return [nag.join(','), ...w].join('\n');
                };
                return [gen(200, 6, 0.1, 0.1), gen(50, 10, 0.2, 0.3), gen(1, 3, 0, 0), 'a,b\n1,2', 'kolumna', 'a,b,c\n,,\n1\n,5', 'x\n-0.5\n0\n-\n.\n1.2.', gen(30, 1, 0.2, 0)];
            },
            check: (inp) => {
                const l = wiersze(inp);
                const nag = l[0].split(',');
                if (!/^[a-z]+(,[a-z]+)*$/.test(l[0]) || nag.length > 10 || new Set(nag).size !== nag.length || l.length > 201) return 'dane';
                const strumien = /^[+-]?(\d+\.?\d*|\.\d+)$/, json = /^-?(0|[1-9]\d*)(\.\d+)?$/;
                return l.slice(1).every((w) => {
                    if (w === '') return false;
                    const f = P.pola(w, ',');
                    return f.length <= nag.length && f.every((x) => /^[A-Za-z0-9 .-]{0,20}$/.test(x) && x === x.trim() && !/\d[eE]/.test(x) && (json.test(x) || !strumien.test(x)));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), nag = P.pola(l[0], ',');
                const json = /^-?(0|[1-9]\d*)(\.\d+)?$/;
                const obj = l.slice(1).map((w) => { const f = P.pola(w, ','); return '  {' + nag.map((k, j) => { const v = f[j]; return `"${k}": ${v === undefined || v === '' ? 'null' : json.test(v) ? v : `"${v}"`}`; }).join(', ') + '}'; });
                return ['[', ...obj.map((o, i) => o + (i < obj.length - 1 ? ',' : '')), ']'].join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
bool czyLiczba(const string &s) {
    stringstream t(s);
    double x;
    char c;
    return (t >> x) && !(t >> c);
}
int main() {
    string linia, pole;
    getline(cin, linia);
    vector<string> naglowek;
    stringstream sn(linia);
    while (getline(sn, pole, ',')) naglowek.push_back(pole);
    vector<string> obiekty;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        vector<string> pola;
        while (getline(ss, pole, ',')) pola.push_back(pole);
        string obj = "  {";
        for (int j = 0; j < (int)naglowek.size(); j++) {
            if (j > 0) obj += ", ";
            obj += "\"" + naglowek[j] + "\": ";
            string v = (j < (int)pola.size() ? pola[j] : "");
            if (v.empty()) obj += "null";
            else if (czyLiczba(v)) obj += v;
            else obj += "\"" + v + "\"";
        }
        obiekty.push_back(obj + "}");
    }
    cout << "[\n";
    for (int i = 0; i < (int)obiekty.size(); i++) {
        cout << obiekty[i];
        if (i + 1 < (int)obiekty.size()) cout << ",";
        cout << "\n";
    }
    cout << "]\n";
    return 0;
}`,
        },
        {
            id: 'ss-b-dzielenie-rachunku', krok: 9, level: 'srednie',
            title: 'Dzielenie rachunku',
            short: 'Ala 120.00: Ala, Ola, Kuba — kto zapłacił, ile i za kogo. Podziel każdy wydatek co do grosza, policz salda i ułóż przelewy: największy dłużnik oddaje największemu wierzycielowi.',
            tags: ['ss >> kto >> zl >> kropka >> gr >> dwukropek', "getline(ss >> ws, imie, ',')", 'map<string, long long>'],
            statement: ['Znajomi wspólnie wydają pieniądze, a każdy wydatek zapisują w wierszu: kto zapłacił, kwota (złote, kropka, dwie cyfry groszy), dwukropek i lista osób, za które zapłacił, oddzielona przecinkami (płacący może być na tej liście albo nie). Wydatek dzieli się po równo między osoby z listy, w groszach: każda dostaje kwotę / k groszy, a pierwsze kwota % k osób z listy — o grosz więcej.',
                'Saldo osoby to suma tego, co zapłaciła, minus suma jej udziałów. Wypisz salda wszystkich osób w kolejności alfabetycznej: imie: +X.XX, imie: -X.XX albo imie: 0.00.',
                'Potem ułóż przelewy: dopóki ktoś ma saldo ujemne, osoba z najniższym saldem (dłużnik) oddaje osobie z najwyższym saldem (wierzycielowi) mniejszą z kwot: tyle, ile jest winna, albo tyle, ile ma dostać. Przy remisie wybieraj osobę pierwszą alfabetycznie. Każdy przelew wypisz jako dluznik -> wierzyciel: kwota. Jeśli nie trzeba żadnego przelewu, wypisz Brak przelewow.',
                "Początek wiersza wczytasz łańcuchem ss >> kto >> zl >> kropka >> gr >> dwukropek, a osoby — pętlą while (getline(ss >> ws, imie, ','))."],
            input_format: ['Wydatki aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Salda osób w kolejności alfabetycznej.', 'Potem przelewy albo wiersz Brak przelewow.'],
            constraints: ['od 1 do 1000 wydatków', 'kwota od 0.01 do 10000.00', 'na liście od 1 do 20 różnych osób', 'najwyżej 50 różnych osób; imiona to słowa z liter'],
            examples: [{ input: 'Ala 120.00: Ala, Ola, Kuba\nOla 45.50: Ola, Kuba\nKuba 10.01: Ala, Ola, Kuba', note: 'Ostatni wydatek to 1001 groszy na 3 osoby: po 333 grosze i 2 grosze reszty, więc Ala i Ola płacą po 334, a Kuba 333. Saldo Ali: 12000 − 4000 − 334 = 7666 groszy. Najpierw Kuba (−56.07) oddaje Ali, potem Ola (−20.59).' }],
            hint: R`map<string, long long> saldo; saldo[kto] += kw; i dla i-tej osoby z listy: saldo[osoba] -= kw / k + (i < kw % k ? 1 : 0);. W pętli przelewów przejdź po mapie (to kolejność alfabetyczna) i ostrymi < oraz > wybierz dłużnika i wierzyciela — remisy same rozstrzygną się alfabetycznie.`,
            tests: (r) => {
                const gen = (n, ileOsob, maxUcz, maxKw) => {
                    const os = r.shuffle(IMIONA).slice(0, ileOsob);
                    return Array.from({ length: n }, () => {
                        const ucz = r.shuffle(os).slice(0, r.int(1, Math.min(maxUcz, os.length)));
                        const kto = r() < 0.8 ? r.pick(ucz) : r.pick(os);
                        return `${kto} ${zl(r.int(1, maxKw))}: ` + ucz.map((x, i) => (i && r() < 0.7 ? ' ' : '') + x).join(',');
                    }).join('\n');
                };
                return [gen(1000, 20, 8, 100000), gen(300, 50, 20, 1000000), gen(5, 3, 3, 5000), 'Ala 10.00: Ala', 'Ala 0.01: Ola, Ela, Iga', 'Ala 100.00: Ola\nOla 100.00: Ala', 'Jan 0.05: Ewa,Iga,Ida', gen(30, 6, 6, 3000)];
            },
            check: (inp) => {
                const l = wiersze(inp), osoby = new Set();
                const ok = l.length <= 1000 && l.every((w) => {
                    const m = w.match(/^([A-Za-z]+) (0|[1-9]\d*)\.(\d\d): ?([A-Za-z]+(?:, ?[A-Za-z]+)*)$/);
                    if (!m) return false;
                    const kw = Number(m[2]) * 100 + Number(m[3]), ucz = m[4].split(',').map((x) => x.trim());
                    osoby.add(m[1]); ucz.forEach((x) => osoby.add(x));
                    return calk(kw, 1, 1000000) && ucz.length <= 20 && new Set(ucz).size === ucz.length;
                });
                return ok && osoby.size <= 50 ? null : 'dane';
            },
            solve: (inp) => {
                const saldo = new Map();
                const dodaj = (k, v) => saldo.set(k, (saldo.get(k) || 0) + v);
                for (const w of wiersze(inp)) {
                    const m = w.match(/^(\S+) (\d+)\.(\d\d): ?(.*)$/);
                    const kw = Number(m[2]) * 100 + Number(m[3]), ucz = m[4].split(',').map((x) => x.trim());
                    dodaj(m[1], kw);
                    const k = ucz.length, baza = Math.floor(kw / k), reszta = kw % k;
                    ucz.forEach((x, i) => dodaj(x, -(baza + (i < reszta ? 1 : 0))));
                }
                const imiona = [...saldo.keys()].sort(cmp);
                const o = imiona.map((x) => { const v = saldo.get(x); return `${x}: ${v > 0 ? '+' : ''}${zl(v)}`; });
                let przelewy = 0;
                for (;;) {
                    let dl = null, wi = null;
                    for (const x of imiona) { const v = saldo.get(x); if (v < 0 && (dl === null || v < saldo.get(dl))) dl = x; if (v > 0 && (wi === null || v > saldo.get(wi))) wi = x; }
                    if (dl === null) break;
                    const kw = Math.min(-saldo.get(dl), saldo.get(wi));
                    o.push(`${dl} -> ${wi}: ${zl(kw)}`);
                    przelewy++;
                    saldo.set(dl, saldo.get(dl) + kw);
                    saldo.set(wi, saldo.get(wi) - kw);
                }
                if (!przelewy) o.push('Brak przelewow');
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
string kwota(long long g) {
    stringstream out;
    out << g / 100 << "." << setw(2) << setfill('0') << g % 100;
    return out.str();
}
int main() {
    map<string, long long> saldo;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string kto, osoba;
        long long zl, gr;
        char kropka, dwukropek;
        ss >> kto >> zl >> kropka >> gr >> dwukropek;
        long long kw = zl * 100 + gr;
        saldo[kto] += kw;
        vector<string> lista;
        while (getline(ss >> ws, osoba, ',')) lista.push_back(osoba);
        long long k = lista.size();
        for (int i = 0; i < k; i++) saldo[lista[i]] -= kw / k + (i < kw % k ? 1 : 0);
    }
    for (auto &[imie, s] : saldo) {
        cout << imie << ": ";
        if (s > 0) cout << "+";
        if (s < 0) cout << "-";
        cout << kwota(llabs(s)) << "\n";
    }
    int przelewy = 0;
    while (true) {
        string dluznik = "", wierzyciel = "";
        for (auto &[imie, s] : saldo) {
            if (s < 0 && (dluznik == "" || s < saldo[dluznik])) dluznik = imie;
            if (s > 0 && (wierzyciel == "" || s > saldo[wierzyciel])) wierzyciel = imie;
        }
        if (dluznik == "") break;
        long long ile = min(-saldo[dluznik], saldo[wierzyciel]);
        cout << dluznik << " -> " << wierzyciel << ": " << kwota(ile) << "\n";
        saldo[dluznik] += ile;
        saldo[wierzyciel] -= ile;
        przelewy++;
    }
    if (przelewy == 0) cout << "Brak przelewow\n";
    return 0;
}`,
        },
        // ================================================================ BAZA · trudne
        {
            id: 'ss-b-rownanie-liniowe', krok: 9, level: 'trudne',
            title: 'Równanie liniowe',
            short: '2(x - 3) + 4 = -(x + 1) — przeczytaj obie strony znak po znaku, zbierz współczynnik przy x i wyraz wolny (nawiasy rekurencją) i podaj rozwiązanie jako skrócony ułamek.',
            tags: ["getline(ss, lewa, '=')", 'peek(), get() i ss >> k', 'rekurencja na nawiasach'],
            statement: ['Każdy wiersz to równanie liniowe z niewiadomą x, na przykład 2x + 3 = 5x - 9 albo 2(x - 3) + 4 = -(x + 1). Rozwiąż je.',
                'Każda strona równania to wyrazy połączone znakami + i -, a przed pierwszym wyrazem może stać znak. Wyraz to liczba (12), liczba z x (3x albo samo x) albo liczba z nawiasem (2(x + 1) albo sam nawias (x + 1)) — liczba przed x albo przed nawiasem mnoży to, co za nią stoi. W nawiasie są znowu wyrazy połączone znakami, więc nawiasy mogą się zagnieżdżać: 3(2(x - 1) - x).',
                'Przenieś wszystko na jedną stronę i doprowadź równanie do postaci A·x = B. Jeśli A ≠ 0, wypisz x = p/q — ułamek skrócony, z dodatnim mianownikiem (minus stoi przy liczniku), a gdy mianownik wynosi 1, samo x = p. Jeśli A = 0, wypisz BRAK ROZWIAZAN, gdy B ≠ 0, albo NIESKONCZENIE WIELE ROZWIAZAN, gdy B = 0.',
                "Najprościej usunąć z wiersza spacje, rozciąć go na dwie strony przez getline(ss, lewa, '=') i czytać każdą stronę funkcją, która dostaje strumień i mnożnik, a na nawiasie wywołuje samą siebie — z mnożnikiem pomnożonym przez liczbę stojącą przed nawiasem."],
            input_format: ['Równania aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Dla każdego równania jeden wiersz: x = p/q, x = p, BRAK ROZWIAZAN albo NIESKONCZENIE WIELE ROZWIAZAN.'],
            constraints: ['od 1 do 500 równań, każde ma najwyżej 200 znaków i dokładnie jeden znak =', 'liczby od 0 do 1000, bez zer wiodących', 'nawiasy zagnieżdżone najwyżej 3 razy',
                'spacje mogą stać tylko wokół znaków +, -, =, ( i ) — nigdy między liczbą a jej x albo nawiasem', 'po wymnożeniu nawiasów współczynniki dochodzą do 10^14 — potrzebny long long'],
            examples: [{ input: '2x + 3 = 5x - 9\nx = 7\n3 - x = 2x + 1\n2(x - 3) + 4 = -(x + 1)\n4x+1=4x+2\n-x - 2 = -2 - x', note: 'Pierwsze: 2x − 5x = −9 − 3, czyli −3x = −12 i x = 4. Czwarte: lewa strona to 2x − 6 + 4 = 2x − 2, prawa −x − 1, więc 3x = 1. W piątym x się skraca i zostaje 1 = 2 — sprzeczność, a w szóstym obie strony są równe dla każdego x.' }],
            hint: R`void wyrazenie(stringstream &ss, long long mnoznik, long long &a, long long &b): dopóki ss.peek() nie jest EOF ani ')' — weź znak (jeśli peek() to + albo -, zrób get()), potem liczbę k (if (isdigit(ss.peek())) ss >> k; inaczej k = 1) i policz m = mnoznik * znak * k. Jeśli dalej stoi x: get() i a += m; jeśli '(': get(), wyrazenie(ss, m, a, b) i get() na ')'; w przeciwnym razie to była zwykła liczba: b += m. Na koniec A = a1 - a2, B = b2 - b1.`,
            tests: (r) => {
                const liczba = () => String(r() < 0.55 ? r.int(1, 9) : r() < 0.6 ? r.int(0, 40) : r.int(1, 1000));
                const wyraz = (gl) => {
                    const t = r.int(0, 9);
                    if (t < 3) return liczba();
                    if (t < 7 || gl >= 3) return (r() < 0.35 ? '' : liczba()) + 'x';
                    return (r() < 0.3 ? '' : liczba()) + '(' + zapis(lista(gl + 1, 3)) + ')';
                };
                const lista = (gl, maks) => Array.from({ length: r.int(1, maks) }, () => [r() < 0.4 ? '-' : '+', wyraz(gl)]);
                const zapis = (t) => t.map(([z, w], i) => (i ? ` ${z} ` : z === '-' ? '-' : '') + w).join('');
                const rownanie = (maks) => {
                    for (;;) {
                        const typ = r.int(0, 9), L = lista(0, maks);
                        let Pr;
                        if (typ < 7) Pr = lista(0, maks);
                        else {
                            // te same wyrazy w innej kolejności: nieskończenie wiele rozwiązań, a z dodaną liczbą — żadnego
                            Pr = r.shuffle(L);
                            if (typ === 9) Pr = r.shuffle([...Pr, [r() < 0.5 ? '+' : '-', String(r.int(1, 50))]]);
                        }
                        let w = r() < 0.5 ? `${zapis(L)} = ${zapis(Pr)}` : `${zapis(Pr)} = ${zapis(L)}`;
                        if (r() < 0.15) w = w.replace(/ /g, '');
                        if (w.length <= 200) return w;
                    }
                };
                const zbior = (n, maks) => Array.from({ length: n }, () => rownanie(maks)).join('\n');
                return [zbior(500, 4), zbior(60, 2), zbior(40, 6),
                    'x = 0\n0 = 0\n0 = 5\n0x = 3\nx = x\n-x = 5\n2x = 1\n-(-(-x)) = 3\n1000(1000(1000(1000x))) = 1\n3 = x\nx + x + x = 1000(x) - 1000\n2(x + 3) = 2x + 6\n2(x + 3) = 2x + 7\n+x = -0\n5 - (x - (3 - (2x + 1))) = 0\n1000(1000(1000(1000x))) = -1000(1000(1000(999x + 1000)))',
                    '7x = 14\n-7x = 14\n6x = -4\n( x ) = ( 5 )\n(x) + (x) = (1)\n10x - 3 = 4x + 3\n0 = x - x\n12 = 0x + 12 + 0'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return l.length <= 500 && l.every((w) => {
                    if (w.length > 200 || !/^[\dx+\-=() ]+$/.test(w) || /\d +[\dx(]/.test(w)) return false;
                    const s = w.replace(/ /g, '').split('=');
                    return s.length === 2 && s.every(czyStronaRown);
                }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => {
                const [L, Pr] = w.replace(/ /g, '').split('=').map(wspStrony);
                let A = L[0] - Pr[0], B = Pr[1] - L[1];
                if (A === 0) return B === 0 ? 'NIESKONCZENIE WIELE ROZWIAZAN' : 'BRAK ROZWIAZAN';
                if (A < 0) { A = -A; B = -B; }
                const g = P.nwd(B, A);
                return A / g === 1 ? `x = ${B / g + 0}` : `x = ${B / g + 0}/${A / g}`;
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
// Czyta wyrazy aż do końca strumienia albo do ')' i dodaje je, pomnożone przez mnoznik,
// do a (współczynnik przy x) i b (wyraz wolny).
void wyrazenie(stringstream &ss, long long mnoznik, long long &a, long long &b) {
    while (ss.peek() != EOF && ss.peek() != ')') {
        long long znak = 1, k = 1;
        if (ss.peek() == '+' || ss.peek() == '-') {
            if (ss.get() == '-') znak = -1;
        }
        if (isdigit(ss.peek())) ss >> k;
        long long m = mnoznik * znak * k;
        if (ss.peek() == 'x') {
            ss.get();
            a += m;
        } else if (ss.peek() == '(') {
            ss.get();
            wyrazenie(ss, m, a, b);
            ss.get();
        } else {
            b += m;
        }
    }
}
int main() {
    string linia;
    while (getline(cin, linia)) {
        string bez = "";
        for (char c : linia)
            if (c != ' ') bez += c;
        stringstream ss(bez);
        string lewa, prawa;
        getline(ss, lewa, '=');
        getline(ss, prawa);
        stringstream sl(lewa), sp(prawa);
        long long a1 = 0, b1 = 0, a2 = 0, b2 = 0;
        wyrazenie(sl, 1, a1, b1);
        wyrazenie(sp, 1, a2, b2);
        long long A = a1 - a2, B = b2 - b1;
        if (A == 0) {
            if (B == 0) cout << "NIESKONCZENIE WIELE ROZWIAZAN\n";
            else cout << "BRAK ROZWIAZAN\n";
            continue;
        }
        if (A < 0) {
            A = -A;
            B = -B;
        }
        long long g = nwd(llabs(B), A);
        if (A / g == 1) cout << "x = " << B / g << "\n";
        else cout << "x = " << B / g << "/" << A / g << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-liczby-slowami', krok: 9, level: 'trudne',
            title: 'Rachunki zapisane słowami',
            short: 'dwa plus dwa razy dwa → szesc. Zamień słowa na liczby (razem z tysiącami), policz wynik z pierwszeństwem mnożenia i zapisz go z powrotem słowami.',
            tags: ['while (ss >> slowo)', 'map<string, int>', 'tysiac / tysiace / tysiecy'],
            statement: ['Każdy wiersz to działanie zapisane słowami (bez polskich liter), na przykład dwa plus dwa razy dwa. Liczby od 0 do 999 999 są zapisane tak, jak czyta się je na głos — trzysta czterdziesci piec tysiecy szescset siedemdziesiat osiem — a między nimi stoją słowa plus, minus i razy.',
                'Policz wynik — jak w matematyce, mnożenie wykonuje się przed dodawaniem i odejmowaniem — i wypisz go słowami w takim samym zapisie. Wynik ujemny poprzedź słowem minus.',
                'Zapis liczby: najpierw tysiące — tysiac, gdy jest ich jeden, a w przeciwnym razie liczba tysięcy i słowo tysiace (gdy liczba kończy się na 2, 3 albo 4, ale nie na 12, 13 ani 14) albo tysiecy (w pozostałych przypadkach) — a potem reszta: setki (sto, dwiescie, …, dziewiecset), dziesiątki (dwadziescia, …, dziewiecdziesiat) albo nastki (dziesiec, …, dziewietnascie) i jedności. Słowo zero pojawia się tylko w liczbie 0.',
                'Wczytując liczbę, dodawaj wartości kolejnych słów do grupy, a na słowie tysiac, tysiace albo tysiecy przemnóż grupę przez 1000 (samo tysiac to 1000) i zacznij nową grupę.'],
            input_format: ['Działania aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Dla każdego działania jego wynik zapisany słowami.'],
            constraints: ['od 1 do 300 działań', 'w działaniu od 1 do 8 liczb, każda od 0 do 999 999', 'każdy iloczyn (także w trakcie mnożenia od lewej) i wynik mają wartość bezwzględną najwyżej 999 999', 'słowa są oddzielone spacjami'],
            examples: [{ input: 'dwa plus dwa razy dwa\ntysiac minus dwa tysiace piecset\nsto razy sto razy dwa minus jeden\ndwadziescia dwa tysiace razy dwa\nzero razy siedemset jedenascie\ntrzysta czterdziesci piec tysiecy szescset siedemdziesiat osiem', note: 'Mnożenie idzie pierwsze: 2 + 2 · 2 = 6. W drugim wierszu 1000 − 2500 = −1500, w trzecim 100 · 100 · 2 − 1 = 19 999. W czwartym 22 000 · 2 = 44 000, a 44 kończy się na 4 (i nie jest to 14), więc tysiace. Ostatni wiersz to sama liczba — wynikiem jest ona sama.' }],
            hint: R`map<string, int> wartosc ze wszystkich słów (jeden → 1, …, dziewietnascie → 19, dwadziescia → 20, …, dziewiecset → 900). W pętli while (ss >> s): słowo z mapy → grupa += wartosc[s]; tysiac/tysiace/tysiecy → liczba += (grupa == 0 ? 1 : grupa) * 1000 i grupa = 0; plus/minus/razy → liczba jest gotowa (liczba + grupa): pomnóż przez nią bieżący iloczyn, a przy plus i minus dodaj iloczyn do sumy i zacznij nowy od 1 albo -1. Zapis słowami: funkcja z trzema vectorami JEDN, DZIES i SETKI.`,
            tests: (r) => {
                const losLiczba = () => {
                    const t = r.int(0, 9);
                    if (t < 3) return r.int(0, 20);
                    if (t < 5) return r.int(21, 999);
                    if (t < 8) return r.int(1000, 999999);
                    return r.pick([1000, 2000, 5000, 12000, 22000, 100000, 101000, 112000, 999999, 15, 115, 1001, 2004, 13013]);
                };
                const dzialanie = (maksN) => {
                    for (;;) {
                        let s = slownie(losLiczba());
                        for (let i = 1, n = r.int(1, maksN); i < n; i++) {
                            const op = r.pick(OPERATORY_SL);
                            s += ` ${op} ${slownie(op === 'razy' ? (r() < 0.7 ? r.int(0, 12) : r.int(0, 1000)) : losLiczba())}`;
                        }
                        if (dzialanieSlowami(s)) return s;
                    }
                };
                const zbior = (n, maksN) => Array.from({ length: n }, () => dzialanie(maksN));
                return [zbior(250, 4).join('\n'), zbior(40, 8).join('\n'), zbior(30, 1).join('\n'), zbior(30, 5).map((w) => odstepy(r, slowaZ(w), 3)).join('\n'),
                    'zero\nzero minus jeden\ntysiac minus tysiac\ndwa razy szesc tysiecy\ndziewiecdziesiat dziewiec razy dziesiec tysiecy minus jeden\njedenascie razy tysiac\ntrzynascie razy tysiac\ndwadziescia dwa razy tysiac\nsto dwanascie razy tysiac\nsto dwadziescia razy tysiac plus sto dwadziescia\ndziewiecset dziewiecdziesiat dziewiec tysiecy dziewiecset dziewiecdziesiat dziewiec minus dziewiecset dziewiecdziesiat dziewiec tysiecy dziewiecset dziewiecdziesiat dziewiec minus dziewiecset dziewiecdziesiat dziewiec tysiecy dziewiecset dziewiecdziesiat dziewiec\npiec razy zero razy dziewiecset tysiecy\nczternascie razy tysiac\ndwadziescia cztery tysiace minus czterdziesci osiem tysiecy\ndwa razy dwa razy dwa razy dwa razy dwa razy dwa razy dwa razy dwa'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return l.length <= 300 && l.every((w) => { const d = dzialanieSlowami(w); return d && d.ile <= 8; }) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => {
                const v = dzialanieSlowami(w).wynik;
                return v < 0 ? `minus ${slownie(-v)}` : slownie(v + 0);
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
const vector<string> JEDN = {"zero", "jeden", "dwa", "trzy", "cztery", "piec", "szesc", "siedem", "osiem", "dziewiec", "dziesiec",
    "jedenascie", "dwanascie", "trzynascie", "czternascie", "pietnascie", "szesnascie", "siedemnascie", "osiemnascie", "dziewietnascie"};
const vector<string> DZIES = {"", "", "dwadziescia", "trzydziesci", "czterdziesci", "piecdziesiat", "szescdziesiat", "siedemdziesiat",
    "osiemdziesiat", "dziewiecdziesiat"};
const vector<string> SETKI = {"", "sto", "dwiescie", "trzysta", "czterysta", "piecset", "szescset", "siedemset", "osiemset", "dziewiecset"};
// Słowa liczby od 1 do 999, każde ze spacją na końcu.
string doTysiaca(int n) {
    string s = "";
    if (n >= 100) {
        s += SETKI[n / 100] + " ";
        n %= 100;
    }
    if (n >= 20) {
        s += DZIES[n / 10] + " ";
        n %= 10;
    }
    if (n > 0) s += JEDN[n] + " ";
    return s;
}
string slownie(long long n) {
    if (n == 0) return "zero";
    string s = "";
    if (n < 0) {
        s = "minus ";
        n = -n;
    }
    int t = n / 1000, reszta = n % 1000;
    if (t == 1) s += "tysiac ";
    else if (t > 1) {
        s += doTysiaca(t);
        if (t % 10 >= 2 && t % 10 <= 4 && (t % 100 < 12 || t % 100 > 14)) s += "tysiace ";
        else s += "tysiecy ";
    }
    if (reszta > 0) s += doTysiaca(reszta);
    s.pop_back();
    return s;
}
int main() {
    map<string, int> wartosc;
    for (int i = 0; i < 20; i++) wartosc[JEDN[i]] = i;
    for (int i = 2; i < 10; i++) wartosc[DZIES[i]] = i * 10;
    for (int i = 1; i < 10; i++) wartosc[SETKI[i]] = i * 100;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string s;
        long long suma = 0, iloczyn = 1, liczba = 0, grupa = 0;
        while (ss >> s) {
            if (s == "plus" || s == "minus" || s == "razy") {
                iloczyn *= liczba + grupa;
                liczba = 0;
                grupa = 0;
                if (s == "plus") {
                    suma += iloczyn;
                    iloczyn = 1;
                }
                if (s == "minus") {
                    suma += iloczyn;
                    iloczyn = -1;
                }
            } else if (s == "tysiac" || s == "tysiace" || s == "tysiecy") {
                liczba += (grupa == 0 ? 1 : grupa) * 1000;
                grupa = 0;
            } else {
                grupa += wartosc[s];
            }
        }
        iloczyn *= liczba + grupa;
        suma += iloczyn;
        cout << slownie(suma) << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-tabela-przestawna', krok: 9, level: 'trudne',
            title: 'Tabela przestawna',
            short: 'Z tabeli CSV zrób zestawienie jak w arkuszu: wiersze według jednej kolumny, kolumny według drugiej, w komórkach sumy trzeciej — z podsumowaniami RAZEM i równo wyrównane.',
            tags: ["getline(ss, pole, ',')", 'map<string, map<string, long long>>', 'setw, left i right'],
            statement: ['Dostajesz tabelę w formacie CSV i masz zrobić z niej tabelę przestawną — taką jak w arkuszu kalkulacyjnym. Pierwszy wiersz wejścia zawiera trzy nazwy kolumn: kolumnę, której wartości staną się wierszami zestawienia, kolumnę, której wartości staną się kolumnami, i kolumnę z liczbami do sumowania. Drugi wiersz to nagłówek CSV, a dalej aż do końca wejścia są wiersze danych.',
                'W komórce zestawienia na przecięciu wiersza w i kolumny k stoi suma liczb ze wszystkich wierszy danych, które w pierwszej wybranej kolumnie mają w, a w drugiej k — albo znak -, gdy takich wierszy nie ma. Na końcu każdego wiersza dodaj kolumnę RAZEM (suma wiersza), a na dole wiersz RAZEM (sumy kolumn i suma wszystkiego).',
                'Wiersze i kolumny ustaw alfabetycznie, tak jak porównuje string. Pierwszy wiersz zestawienia to nagłówek: nazwa kolumny wierszy, wartości kolumn i RAZEM.',
                'Każda kolumna zestawienia ma szerokość swojego najdłuższego napisu (razem z nagłówkiem i wierszem RAZEM). Pierwsza kolumna jest wyrównana do lewej, pozostałe do prawej, a kolumny oddziela | ze spacją z każdej strony.'],
            input_format: ['Trzy nazwy kolumn, potem nagłówek CSV i wiersze danych aż do końca wejścia.'],
            output_format: ['Wyrównane zestawienie z kolumną i wierszem RAZEM.'],
            constraints: ['od 1 do 2000 wierszy danych, w każdym tyle pól, ile w nagłówku (od 3 do 8)', 'nazwy kolumn to małe litery i _; trzy wybrane kolumny są różne', 'liczby do sumowania są całkowite, od -10 000 000 do 10 000 000 — sumy nie zmieszczą się w int',
                'pozostałe pola to niepuste słowa z liter, cyfr i _, różne od RAZEM', 'najwyżej 30 różnych wartości wierszy i 10 różnych wartości kolumn'],
            examples: [{ input: 'region kwartal sprzedaz\nregion,kwartal,produkt,sprzedaz\npolnoc,Q1,rowery,120\npoludnie,Q1,rowery,80\npolnoc,Q2,hulajnogi,45\npolnoc,Q1,hulajnogi,30\nzachod,Q3,rowery,200\npoludnie,Q2,rowery,15', note: 'Północ w Q1 sprzedała 120 + 30 = 150 (rowery i hulajnogi razem). Zachód nic nie sprzedał w Q1 i Q2, więc tam stoją kreski. Pierwsza kolumna ma szerokość 8 — tyle liter ma poludnie — a kolumna Q2 szerokość 2.' }],
            hint: R`Sumy trzymaj w map<string, map<string, long long>> tab i w dwóch mapach sum wierszy i kolumn — mapa sama ułoży klucze alfabetycznie. Potem zbuduj całe zestawienie jako vector<vector<string>> (liczby zamień na napisy przez to_string), policz szerokości kolumn i wypisz: cout << left << setw(szer[0]) dla pierwszej kolumny, a cout << " | " << right << setw(szer[j]) dla pozostałych.`,
            tests: (r) => {
                const REGIONY = ['polnoc', 'poludnie', 'wschod', 'zachod', 'centrum'];
                const KWARTALY = ['Q1', 'Q2', 'Q3', 'Q4'];
                const gen = (n, nazwy, wartW, wartK, lo, hi) => {
                    const nag = r.shuffle(nazwy);
                    const wiersz = () => nag.map((c) => {
                        if (c === nazwy[0]) return r.pick(wartW);
                        if (c === nazwy[1]) return r.pick(wartK);
                        if (c === nazwy[2]) return String(r.int(lo, hi));
                        return r() < 0.5 ? String(r.int(0, 999)) : P.litery(r, 2, 7);
                    }).join(',');
                    return [odstepy(r, nazwy.slice(0, 3), 2), nag.join(','), ...Array.from({ length: n }, wiersz)].join('\n');
                };
                return [
                    gen(2000, ['sklep', 'miesiac', 'obrot', 'id', 'kasjer'], r.shuffle(IMIONA).slice(0, 30), MIESIACE.slice(0, 10).map((m) => m.slice(0, 3)), 5000000, 10000000),
                    gen(300, ['region', 'kwartal', 'sprzedaz', 'produkt'], REGIONY, KWARTALY, -500, 5000),
                    gen(1, ['a', 'b', 'c'], ['x'], ['y'], 1, 9),
                    gen(60, ['kto', 'co', 'ile', 'uwagi', 'kod', 'nr', 'data', 'zrodlo'], ['Zenon', 'ala', 'Ala', '_x', 'b2'], ['b', 'A', 'a', 'B', '10', '9'], -100, 100),
                    'w k v\nw,k,v\nx,a,5\nx,a,-5\ny,b,3\ny,a,0',
                    gen(50, ['region_sprzedazy', 'kwartal_roku', 'wartosc_sprzedazy_brutto'], REGIONY.slice(0, 2), KWARTALY, 1, 9),
                    gen(500, ['dzial', 'rok', 'saldo', 'opis'], ['kadry', 'it', 'sprzedaz', 'magazyn', 'zarzad'], ['2019', '2020', '2021', '2022', '2023', '2024'], -10000000, 10000000),
                ];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (l.length < 3 || l.length > 2002) return 'dane';
                const wyb = slowaZ(l[0]), nag = l[1].split(',');
                if (wyb.length !== 3 || new Set(wyb).size !== 3 || nag.length < 3 || nag.length > 8 || new Set(nag).size !== nag.length || !nag.every((x) => /^[a-z_]+$/.test(x))) return 'dane';
                const [iw, ik, iv] = wyb.map((x) => nag.indexOf(x));
                if (iw < 0 || ik < 0 || iv < 0) return 'dane';
                const W = new Set(), K = new Set();
                for (const w of l.slice(2)) {
                    const p = w.split(',');
                    if (p.length !== nag.length) return 'dane';
                    if (!p.every((x, j) => (j === iv ? czyKanon(x) && Math.abs(Number(x)) <= 10000000 : /^[A-Za-z0-9_]+$/.test(x) && x !== 'RAZEM'))) return 'dane';
                    W.add(p[iw]); K.add(p[ik]);
                }
                return W.size <= 30 && K.size <= 10 ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp);
                const [kw, kk, kv] = slowaZ(l[0]), nag = l[1].split(',');
                const [iw, ik, iv] = [kw, kk, kv].map((x) => nag.indexOf(x));
                const tab = new Map(), sW = new Map(), sK = new Map();
                const dodaj = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
                let razem = 0;
                for (const w of l.slice(2)) {
                    const p = w.split(','), v = Number(p[iv]);
                    dodaj(tab, `${p[iw]}|${p[ik]}`, v); dodaj(sW, p[iw], v); dodaj(sK, p[ik], v);
                    razem += v;
                }
                const Ws = [...sW.keys()].sort(cmp), Ks = [...sK.keys()].sort(cmp);
                const z = [[kw, ...Ks, 'RAZEM'],
                    ...Ws.map((w) => [w, ...Ks.map((k) => (tab.has(`${w}|${k}`) ? String(tab.get(`${w}|${k}`)) : '-')), String(sW.get(w))]),
                    ['RAZEM', ...Ks.map((k) => String(sK.get(k))), String(razem)]];
                const szer = z[0].map((_, j) => Math.max(...z.map((w) => w[j].length)));
                return z.map((w) => w.map((x, j) => (j === 0 ? x.padEnd(szer[0]) : x.padStart(szer[j]))).join(' | ')).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string kolW, kolK, kolV, linia, pole;
    cin >> kolW >> kolK >> kolV;
    getline(cin >> ws, linia);
    vector<string> naglowek;
    stringstream sn(linia);
    while (getline(sn, pole, ',')) naglowek.push_back(pole);
    int iw = 0, ik = 0, iv = 0;
    for (int i = 0; i < (int)naglowek.size(); i++) {
        if (naglowek[i] == kolW) iw = i;
        if (naglowek[i] == kolK) ik = i;
        if (naglowek[i] == kolV) iv = i;
    }
    map<string, map<string, long long>> tab;
    map<string, long long> sumaW, sumaK;
    long long razem = 0;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        vector<string> p;
        while (getline(ss, pole, ',')) p.push_back(pole);
        long long v;
        stringstream sv(p[iv]);
        sv >> v;
        tab[p[iw]][p[ik]] += v;
        sumaW[p[iw]] += v;
        sumaK[p[ik]] += v;
        razem += v;
    }
    vector<vector<string>> z;
    vector<string> w = {kolW};
    for (auto &[k, s] : sumaK) w.push_back(k);
    w.push_back("RAZEM");
    z.push_back(w);
    for (auto &[nazwa, s] : sumaW) {
        w = {nazwa};
        for (auto &[k, sk] : sumaK) {
            if (tab[nazwa].count(k)) w.push_back(to_string(tab[nazwa][k]));
            else w.push_back("-");
        }
        w.push_back(to_string(s));
        z.push_back(w);
    }
    w = {"RAZEM"};
    for (auto &[k, s] : sumaK) w.push_back(to_string(s));
    w.push_back(to_string(razem));
    z.push_back(w);
    vector<int> szer(z[0].size(), 0);
    for (auto &wiersz : z)
        for (int j = 0; j < (int)wiersz.size(); j++) szer[j] = max(szer[j], (int)wiersz[j].size());
    for (auto &wiersz : z) {
        cout << left << setw(szer[0]) << wiersz[0];
        for (int j = 1; j < (int)wiersz.size(); j++) cout << " | " << right << setw(szer[j]) << wiersz[j];
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-makra', krok: 9, level: 'trudne',
            title: 'Makra jak w preprocesorze',
            short: '#define TAU 2 * PI — rozwijaj makra w tekście tak jak preprocesor C++: całymi słowami, rekurencyjnie i bez zapętlenia, gdy makro odwołuje się do samego siebie.',
            tags: ['getline(ss >> ws, tresc)', 'map<string, string>', 'rekurencja i set<string>'],
            statement: ['Zanim kompilator zobaczy program, preprocesor podmienia w nim makra. Napisz uproszczony preprocesor. Wiersze wejścia są trzech rodzajów:',
                '#define NAZWA tresc — od tej chwili słowo NAZWA oznacza tresc, czyli resztę wiersza (co najmniej jedno słowo); ponowne #define tej samej nazwy zastępuje starą treść. #undef NAZWA — od tej chwili NAZWA nie jest makrem (jeśli nie była, nic się nie dzieje). Każdy inny wiersz to tekst do rozwinięcia.',
                'Tekst dzielimy na słowa po spacjach (słowo to ciąg znaków bez spacji — więc w PI*r nie ma słowa PI). Każde słowo, które jest nazwą makra, zastępujemy słowami jego treści, a te też rozwijamy, i tak dalej. Jak w prawdziwym preprocesorze makro nie rozwija się wewnątrz samego siebie: jeśli w trakcie rozwijania makra A znowu trafimy na słowo A, zostaje ono bez zmian. Liczą się makra zdefiniowane w chwili, gdy rozwijamy dany wiersz.',
                'Dla każdego wiersza tekstu wypisz rozwinięty tekst — słowa oddzielone pojedynczymi spacjami. Wiersze #define i #undef nic nie wypisują.'],
            input_format: ['Wiersze aż do końca wejścia.'],
            output_format: ['Rozwinięte wiersze tekstu w kolejności z wejścia.'],
            constraints: ['od 1 do 1000 wierszy, każdy ma najwyżej 200 znaków; nie ma pustych wierszy ani spacji na początku i końcu wiersza', 'nazwy makr to litery, cyfry i _, nie zaczynają się od cyfry', 'wiersz tekstu nie zaczyna się od #', 'całe wyjście ma najwyżej 25 000 znaków'],
            examples: [{ input: '#define PI 3.14\n#define TAU 2 * PI\n#define POLE PI * r * r\nobwod = TAU * r\npole = POLE\n#define A B A\n#define B A B\nA i B\n#undef PI\nTAU', note: 'TAU rozwija się w 2 * PI, a PI w 3.14. W A i B: A → B A, w środku B → A B, ale A jest już rozwijane, więc zostaje A — razem A B A. Po #undef PI słowo PI zostaje bez zmian.' }],
            hint: R`map<string, string> makra; przy #define: ss >> nazwa; getline(ss >> ws, tresc); makra[nazwa] = tresc;. Do rozwijania napisz void rozwin(const string &slowo, map<string, string> &makra, set<string> &aktywne, vector<string> &wynik): gdy słowo nie jest makrem albo jest w aktywne, dopisz je do wyniku; w przeciwnym razie wstaw je do aktywne, rozwiń po kolei słowa jego treści (stringstream i >>), a potem usuń je z aktywne.`,
            tests: (r) => {
                const NAZWY = ['PI', 'TAU', 'N', 'M', 'MAX', 'MIN', 'ROZMIAR', 'KOLOR', 'A', 'B', 'C', 'X', 'Y', 'IMIE', 'POWITANIE', 'WERSJA', 'DEBUG',
                    'TAK', 'NIE', 'ZERO', 'JEDEN', 'KWADRAT', 'SUMA', 'LOG', 'f', 'g', 'x1', '_tmp', 'LICZBA_2', 'Ab'];
                const ZWYKLE = ['int', 'x', '=', '+', '*', '-', '(', ')', ';', 'return', 'cout', '<<', 'endl', 'if', 'else', '0', '1', '2', '10',
                    '3.14', 'ala', 'ma', 'kota', 'i', 'psa', 'hello', 'world', 'r', 'n', 'a[i]', 'f(x)', 'PI*r', 'TAU;', '#', 'pi', 'Pi'];
                const gen = (n, ileNazw, maxTresc, pMakro) => {
                    const nazwy = r.shuffle(NAZWY).slice(0, ileNazw), makra = new Map(), out = [];
                    const slowo = () => (r() < pMakro ? r.pick(nazwy) : r.pick(ZWYKLE));
                    let rozmiar = 0;
                    for (let proby = 0; out.length < n && proby < 50 * n; proby++) {
                        const t = r.int(0, 9);
                        if (t < 3) {
                            const nm = r.pick(nazwy), tr = Array.from({ length: r.int(1, maxTresc) }, slowo);
                            makra.set(nm, tr.join(' '));
                            out.push(`#define ${nm} ${tr.join(r() < 0.1 ? '  ' : ' ')}`);
                        } else if (t < 4) {
                            const nm = r.pick(nazwy);
                            makra.delete(nm);
                            out.push(`#undef ${nm}`);
                        } else {
                            const tekst = Array.from({ length: r.int(1, 8) }, slowo);
                            if (tekst[0][0] === '#') continue;
                            const wyn = rozwinMakra(tekst, makra, 60);
                            if (!wyn || rozmiar + wyn.join(' ').length + 1 > 20000) continue;
                            rozmiar += wyn.join(' ').length + 1;
                            out.push(tekst.join(' '));
                        }
                    }
                    return out.join('\n');
                };
                const lancuch = Array.from({ length: 20 }, (_, i) => `#define A${i + 1} ${i === 19 ? 'koniec' : `A${i + 2}`}`);
                return [gen(1000, 30, 5, 0.35), gen(100, 6, 4, 0.5), gen(200, 3, 3, 0.6),
                    '#define X X + 1\nX\n#define Y Z\n#define Z Y\nY Z\n#define LICZ 1 2 3\nLICZ LICZ\n#undef NIEMA\n#define LICZ 4\nLICZ\n#undef LICZ\nLICZ\n#define PI 3.14159\n2*PI PI* PI ;PI PI;\n#define a A\n#define A a\na A\n#define DUZO A B C D E F G H\nDUZO',
                    [...lancuch.slice().reverse(), 'A1', 'A7 i A20', '#undef A10', 'A1'].join('\n'),
                    '#define P Q\nP\n#define Q 5\nP\n#define Q P\nP Q\n#define A B B\n#define B C C\n#define C D D\n#define D E E\n#define E x x\nA\n#define    W   1   2\nW'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (l.length > 1000) return 'dane';
                const makra = new Map();
                let rozmiar = 0;
                for (const w of l) {
                    if (!w || w !== w.trim() || w.length > 200 || /\t/.test(w)) return 'dane';
                    if (w[0] === '#') {
                        let m = /^#define +([A-Za-z_]\w*) +(\S.*)$/.exec(w);
                        if (m) { makra.set(m[1], m[2]); continue; }
                        m = /^#undef +([A-Za-z_]\w*)$/.exec(w);
                        if (m) { makra.delete(m[1]); continue; }
                        return 'dane';
                    }
                    const wyn = rozwinMakra(slowaZ(w), makra, 5000);
                    if (!wyn) return 'dane';
                    rozmiar += wyn.join(' ').length + 1;
                    if (rozmiar > 25000) return 'dane';
                }
                return null;
            },
            solve: (inp) => {
                const makra = new Map(), o = [];
                for (const w of wiersze(inp)) {
                    const t = slowaZ(w);
                    if (t[0] === '#define') makra.set(t[1], t.slice(2).join(' '));
                    else if (t[0] === '#undef') makra.delete(t[1]);
                    else o.push(rozwinMakra(t, makra, 1e9).join(' '));
                }
                return o.join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
void rozwin(const string &slowo, map<string, string> &makra, set<string> &aktywne, vector<string> &wynik) {
    if (makra.count(slowo) == 0 || aktywne.count(slowo) == 1) {
        wynik.push_back(slowo);
        return;
    }
    aktywne.insert(slowo);
    stringstream ss(makra[slowo]);
    string s;
    while (ss >> s) rozwin(s, makra, aktywne, wynik);
    aktywne.erase(slowo);
}
int main() {
    map<string, string> makra;
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        string pierwsze, nazwa;
        ss >> pierwsze;
        if (pierwsze == "#define") {
            string tresc;
            ss >> nazwa;
            getline(ss >> ws, tresc);
            makra[nazwa] = tresc;
        } else if (pierwsze == "#undef") {
            ss >> nazwa;
            makra.erase(nazwa);
        } else {
            stringstream st(linia);
            set<string> aktywne;
            vector<string> wynik;
            string s;
            while (st >> s) rozwin(s, makra, aktywne, wynik);
            for (int i = 0; i < (int)wynik.size(); i++) {
                if (i > 0) cout << " ";
                cout << wynik[i];
            }
            cout << "\n";
        }
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-pochodna', krok: 9, level: 'trudne',
            title: 'Pochodna wielomianu',
            short: '1 3x^2 + 2x - 7 → 6x + 2. Rozbierz wielomian na wyrazy, policz k-tą pochodną i wypisz wynik uporządkowany: od najwyższej potęgi i z połączonymi wyrazami podobnymi.',
            tags: ['peek(), get() i ss >> liczba', 'map<int, long long>', 'rbegin()'],
            statement: ['Każdy wiersz zawiera liczbę k i wielomian zmiennej x, na przykład 3x^2 + 2x - 7. Wyraz wielomianu to liczba (7), liczba z x (2x albo samo x) albo liczba z potęgą x (3x^2 albo samo x^2). Wyrazy łączą znaki + i - otoczone spacjami, a przed pierwszym wyrazem może stać minus (bez spacji). Wyrazy nie muszą być uporządkowane, a ta sama potęga może się powtarzać.',
                'Pochodna wyrazu a·x^e to a·e·x^(e−1), a pochodna liczby to 0. Policz k-tą pochodną wielomianu — czyli k razy z rzędu weź pochodną — i wypisz ją w postaci uporządkowanej. Dla k = 0 po prostu uporządkuj wielomian.',
                'Postać uporządkowana: wyrazy od najwyższej potęgi, każda potęga najwyżej raz (wyrazy podobne dodane), bez wyrazów z zerem. Przy x nie piszemy współczynnika 1 (x, x^5, -x^2), a x^1 piszemy jako x. Pierwszy wyraz ujemny zaczyna się od minusa (-4x^3), a kolejne łączą znaki + albo - ze spacjami. Jeśli nie zostaje żaden wyraz, wypisz 0.',
                'Wygodny sposób: usuń spacje i przed każdym znakiem + i - wstaw spację — wtedy ss >> wyraz da kolejne wyrazy razem ze znakami, np. +2x albo -7.'],
            input_format: ['Wiersze aż do końca wejścia: liczba k, spacja i wielomian.'],
            output_format: ['Dla każdego wiersza k-ta pochodna w postaci uporządkowanej.'],
            constraints: ['od 1 do 200 wierszy', 'k od 0 do 5', 'od 1 do 10 wyrazów; współczynniki od 1 do 1000, wykładniki przy x^ od 2 do 20', 'współczynniki wyniku mogą nie zmieścić się w int — użyj long long'],
            examples: [{ input: '1 3x^2 + 2x - 7\n2 x^4 - x^2 + 5\n1 5\n0 2x + 3 - x^2 + x\n3 x^3 + x^3\n1 4x^3 - 2x^2 + x^2 - 4x^3', note: 'W drugim wierszu x^4 → 4x^3 → 12x^2, a -x^2 → -2x → -2; piątka znika już przy pierwszej pochodnej. W czwartym k = 0, więc tylko porządkujemy: 2x + x = 3x. W ostatnim 4x^3 i -4x^3 się znoszą, a -2x^2 + x^2 = -x^2 daje pochodną -2x.' }],
            hint: R`Po wstawieniu spacji przed znakami czytaj while (st >> wyraz) i każdy wyraz rozbierz osobnym strumieniem sw: znak (if (sw.peek() == '+' || sw.peek() == '-') i get()), współczynnik (if (isdigit(sw.peek())) sw >> c), potem x (get()) i ewentualnie ^ (get() i sw >> e). Zapisuj wsp[e] += a w map<int, long long>. Pochodna: nowa mapa z nowa[e - 1] += a * e dla e > 0. Wypisuj od wsp.rbegin(), pomijając zera.`,
            tests: (r) => {
                const zapisz = (t) => t.map(([z, a, e, jawne], i) => {
                    const w = e === 0 ? String(a) : (a === 1 && !jawne ? '' : String(a)) + 'x' + (e === 1 ? '' : `^${e}`);
                    return (i ? ` ${z} ` : z === '-' ? '-' : '') + w;
                }).join('');
                const wiel = (ile, maxE, maxA) => {
                    const t = Array.from({ length: ile }, () => [r() < 0.4 ? '-' : '+', r() < 0.5 ? r.int(1, 9) : r() < 0.3 ? 1 : r.int(1, maxA), r.int(0, maxE), r() < 0.1]);
                    if (r() < 0.25 && t.length < 10) { const [z, a, e] = r.pick(t); t.push([z === '-' ? '+' : '-', a, e, false]); }
                    return zapisz(r.shuffle(t));
                };
                const zbior = (n, maxIle, maxE, maxA) => Array.from({ length: n }, () => `${r.int(0, 5)} ${wiel(r.int(1, maxIle), maxE, maxA)}`).join('\n');
                return [zbior(200, 10, 20, 1000), zbior(50, 4, 6, 20), zbior(30, 3, 3, 5),
                    `5 ${Array(10).fill('1000x^20').join(' + ')}\n1 x\n2 x^2\n1 -x^3\n0 x^2 + 1x^2 - 2x^2\n0 1x + 1\n3 x^2 + x + 7\n0 -1\n4 5x^4\n0 -x + x^20 - x^5\n1 1000\n2 -3x^3 + 3x^3 + x^2\n0 x - x + 1 - 1\n1 -1000x^20 - 1000x^19`];
            },
            check: (inp) => {
                const l = wiersze(inp);
                return l.length <= 200 && l.every((w) => /^[0-5] \S/.test(w) && wyrazyWielomianu(w.slice(2)) !== null) ? null : 'dane';
            },
            solve: (inp) => wiersze(inp).map((w) => {
                let wsp = new Map();
                for (const [a, e] of wyrazyWielomianu(w.slice(2))) wsp.set(e, (wsp.get(e) || 0) + a);
                for (let i = 0; i < Number(w[0]); i++) {
                    const nowe = new Map();
                    for (const [e, a] of wsp) if (e > 0) nowe.set(e - 1, (nowe.get(e - 1) || 0) + a * e);
                    wsp = nowe;
                }
                const t = [...wsp].filter(([, a]) => a !== 0).sort((x, y) => y[0] - x[0]);
                if (!t.length) return '0';
                return t.map(([e, a], i) => {
                    const b = Math.abs(a), s = (b === 1 && e > 0 ? '' : String(b)) + (e > 0 ? 'x' : '') + (e > 1 ? `^${e}` : '');
                    return i === 0 ? (a < 0 ? '-' : '') + s : ` ${a < 0 ? '-' : '+'} ${s}`;
                }).join('');
            }).join('\n'),
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    string linia;
    while (getline(cin, linia)) {
        stringstream ss(linia);
        int k;
        string w;
        ss >> k;
        getline(ss >> ws, w);
        // bez spacji, ale ze spacją przed każdym znakiem: "3x^2 +2x -7"
        string t = "";
        for (char c : w) {
            if (c == ' ') continue;
            if (c == '+' || c == '-') t += ' ';
            t += c;
        }
        map<int, long long> wsp;
        stringstream st(t);
        string wyraz;
        while (st >> wyraz) {
            stringstream sw(wyraz);
            long long a = 1;
            int e = 0;
            if (sw.peek() == '+' || sw.peek() == '-') {
                if (sw.get() == '-') a = -1;
            }
            if (isdigit(sw.peek())) {
                long long c;
                sw >> c;
                a *= c;
            }
            if (sw.peek() == 'x') {
                sw.get();
                e = 1;
                if (sw.peek() == '^') {
                    sw.get();
                    sw >> e;
                }
            }
            wsp[e] += a;
        }
        for (int i = 0; i < k; i++) {
            map<int, long long> nowe;
            for (auto &[e, a] : wsp)
                if (e > 0) nowe[e - 1] += a * e;
            wsp = nowe;
        }
        bool pierwszy = true;
        for (auto it = wsp.rbegin(); it != wsp.rend(); it++) {
            int e = it->first;
            long long a = it->second;
            if (a == 0) continue;
            if (pierwszy) {
                if (a < 0) cout << "-";
            } else {
                if (a < 0) cout << " - ";
                else cout << " + ";
            }
            a = llabs(a);
            if (a != 1 || e == 0) cout << a;
            if (e >= 1) cout << "x";
            if (e >= 2) cout << "^" << e;
            pierwszy = false;
        }
        if (pierwszy) cout << "0";
        cout << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-masa-czasteczkowa', krok: 9, level: 'trudne',
            title: 'Masa cząsteczkowa',
            short: 'K4[Fe(CN)6] → 368.345. Przeczytaj wzór chemiczny znak po znaku — symbole pierwiastków, liczby i zagnieżdżone nawiasy — i policz masę cząsteczki co do tysięcznej.',
            tags: ['peek() i get()', 'rekurencja na nawiasach', 'map<string, long long>'],
            statement: ['Najpierw dostajesz tablicę mas atomowych: m wierszy z symbolem pierwiastka i jego masą (zawsze z trzema cyframi po kropce). Potem aż do końca wejścia są wzory chemiczne — dla każdego policz masę cząsteczki.',
                'Symbol pierwiastka to wielka litera, po której może stać jedna mała (C to węgiel, Ca to wapń, a CO to węgiel i tlen). Po symbolu może stać liczba atomów (H2O to dwa atomy wodoru i jeden tlenu). Część wzoru można ująć w nawias okrągły albo kwadratowy, a liczba za nawiasem mnoży całą jego zawartość: Ca(OH)2 to Ca + 2·(O + H). Nawiasy mogą się zagnieżdżać, np. K4[Fe(CN)6].',
                'Wypisz masę z dokładnie trzema cyframi po kropce. Licz w tysięcznych częściach jednostki, na liczbach całkowitych, a nie na double — wtedy wynik wyjdzie dokładny. Jeśli we wzorze jest symbol, którego nie ma w tablicy, wypisz NIEZNANY PIERWIASTEK i ten symbol — pierwszy taki od lewej.'],
            input_format: ['Liczba m, potem m wierszy: symbol i masa.', 'Dalej wzory chemiczne aż do końca wejścia, po jednym w wierszu.'],
            output_format: ['Dla każdego wzoru jego masa albo NIEZNANY PIERWIASTEK i symbol.'],
            constraints: ['m od 1 do 60, symbole w tablicy są różne, masy od 0.001 do 999.999', 'od 1 do 1000 wzorów, każdy ma najwyżej 100 znaków', 'liczby we wzorze od 1 do 99; nawiasy są niepuste i zagnieżdżone najwyżej 5 razy', 'cząsteczka ma najwyżej milion atomów'],
            examples: [{ input: '7\nH 1.008\nO 15.999\nC 12.011\nCa 40.078\nN 14.007\nFe 55.845\nK 39.098\nH2O\nCO2\nCa(OH)2\nC6H12O6\nK4[Fe(CN)6]\nNaCl', note: 'Ca(OH)2 = 40.078 + 2 · (15.999 + 1.008) = 74.092. W CO2 są dwa symbole: C i O. W NaCl po N stoi mała litera, więc to symbol Na — a takiego nie ma w tablicy.' }],
            hint: R`Masę wczytaj jako cin >> symbol >> calosc >> kropka >> tysieczne i zapisz calosc * 1000 + tysieczne. Wzór licz funkcją long long grupa(stringstream &ss, map<string, long long> &masa, string &blad), która działa, dopóki peek() nie jest EOF ani nawiasem zamykającym: char c = ss.get(); przy ( albo [ wywołuje samą siebie i potem get() zjada nawias zamykający, a przy wielkiej literze dokleja małą literę, jeśli islower(ss.peek()). Po każdym kawałku: if (isdigit(ss.peek())) ss >> ile.`,
            tests: (r) => {
                const ZNANE_WZORY = ['H2O', 'CO2', 'NaCl', 'C6H12O6', 'Ca(OH)2', 'K4[Fe(CN)6]', 'H2SO4', 'CuSO4', 'Al2(SO4)3', 'Fe2O3', 'CH3COOH', 'C2H5OH',
                    '(NH4)2SO4', 'Mg(OH)2', 'Ca3(PO4)2', 'Na2CO3', 'KMnO4', 'Ba(NO3)2', 'Hg2Cl2', '[Cu(NH3)4]SO4', 'K3[Fe(CN)6]', '[Co(NH3)6]Cl3',
                    'C12H22O11', 'U', 'He', 'NaHCO3', 'Pb(NO3)2', 'AgNO3', 'Cr2O3', 'ZnCl2', 'Fe3O4', 'SiO2', 'CaCO3', 'NH3', 'CH4', 'O3', 'Co', 'CO', 'CoO', 'Sn'];
                const losWzor = (syms, gl, maxCz) => {
                    let s = '';
                    for (let i = 0, n = r.int(1, maxCz); i < n; i++) {
                        if (gl < 5 && r() < 0.25) {
                            const [o, z] = r() < 0.6 ? ['(', ')'] : ['[', ']'];
                            s += o + losWzor(syms, gl + 1, 3) + z;
                        } else s += r.pick(syms);
                        if (r() < 0.6) s += String(r() < 0.85 ? r.int(2, 12) : r.int(1, 99));
                    }
                    return s;
                };
                const gen = (ileTab, q, pZnany, maxCz) => {
                    const tab = r.shuffle(PIERWIASTKI).slice(0, ileTab), masy = new Map(tab);
                    const znane = tab.map((x) => x[0]), wszystkie = PIERWIASTKI.map((x) => x[0]).concat(['Xy', 'Qq', 'Zz', 'J', 'Ho']);
                    const wz = [];
                    while (wz.length < q) {
                        const w = r() < 0.3 ? r.pick(ZNANE_WZORY) : losWzor(r() < pZnany ? znane : wszystkie, 0, maxCz);
                        const x = w.length <= 100 && wzorChem(w, masy);
                        if (x && x.atomy <= 1e6) wz.push(w);
                    }
                    return [String(ileTab), ...tab.map(([s, m]) => `${s} ${masaTxt(m)}`), ...wz].join('\n');
                };
                return [gen(36, 1000, 0.8, 6), gen(10, 200, 0.5, 4), gen(36, 300, 1, 8), gen(1, 20, 1, 3),
                    '3\nH 1.008\nO 15.999\nU 238.029\nH\nO\nHO\nHo\nOH\n((((H2)2)2)2)2\n[[[H99]99]99]O\n[[[U99]99]99]\nH1O1\n[(H)]\nH99O99\nXy(H)\nH(Xx2Yy)3Zz\n[(U2)3]4H',
                    '2\nA 0.001\nB 999.999\nAB\nA99B99\n(AB)99\nBA2'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 1, 60)) return 'dane';
                const m = Number(l[0]);
                if (l.length < m + 2 || l.length > m + 1001) return 'dane';
                const masy = new Map();
                for (const w of l.slice(1, m + 1)) {
                    const t = /^([A-Z][a-z]?) (0|[1-9]\d{0,2})\.(\d{3})$/.exec(w);
                    if (!t || masy.has(t[1])) return 'dane';
                    const v = Number(t[2]) * 1000 + Number(t[3]);
                    if (v < 1) return 'dane';
                    masy.set(t[1], v);
                }
                return l.slice(m + 1).every((w) => { const x = w.length <= 100 && wzorChem(w, masy); return x && x.atomy <= 1e6; }) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), m = Number(l[0]);
                const masy = new Map(l.slice(1, m + 1).map((w) => { const [s, v] = w.split(' '); const [c, t] = v.split('.'); return [s, Number(c) * 1000 + Number(t)]; }));
                return l.slice(m + 1).map((w) => { const x = wzorChem(w, masy); return x.nieznany ? `NIEZNANY PIERWIASTEK ${x.nieznany}` : masaTxt(x.masa); }).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
// Masa (w tysięcznych) kawałka wzoru aż do końca albo do nawiasu zamykającego.
long long grupa(stringstream &ss, map<string, long long> &masa, string &blad) {
    long long suma = 0;
    while (ss.peek() != EOF && ss.peek() != ')' && ss.peek() != ']') {
        long long m = 0;
        char c = ss.get();
        if (c == '(' || c == '[') {
            m = grupa(ss, masa, blad);
            ss.get();
        } else {
            string symbol = "";
            symbol += c;
            if (islower(ss.peek())) symbol += (char)ss.get();
            if (masa.count(symbol)) m = masa[symbol];
            else if (blad == "") blad = symbol;
        }
        long long ile = 1;
        if (isdigit(ss.peek())) ss >> ile;
        suma += m * ile;
    }
    return suma;
}
int main() {
    int m;
    cin >> m;
    map<string, long long> masa;
    for (int i = 0; i < m; i++) {
        string symbol;
        long long calosc, tysieczne;
        char kropka;
        cin >> symbol >> calosc >> kropka >> tysieczne;
        masa[symbol] = calosc * 1000 + tysieczne;
    }
    string wzor;
    while (cin >> wzor) {
        stringstream ss(wzor);
        string blad = "";
        long long wynik = grupa(ss, masa, blad);
        if (blad != "") cout << "NIEZNANY PIERWIASTEK " << blad << "\n";
        else cout << wynik / 1000 << "." << setw(3) << setfill('0') << wynik % 1000 << "\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-jednostki', krok: 9, level: 'trudne',
            title: 'Przeliczanie jednostek',
            short: '1 mila = 1.609344 km, 1 km = 1000 m… ile metrów ma 12 cali? Z przeliczników zbuduj graf jednostek i na każde pytanie przejdź BFS-em od jednej jednostki do drugiej.',
            tags: ['cin >> a >> A >> znak >> b >> B', 'map<string, vector<pair<string, double>>>', 'BFS i kolejka'],
            statement: ['Najpierw dostajesz m przeliczników w postaci a A = b B, np. 1 km = 1000 m — znaczy to, że a jednostek A to tyle samo co b jednostek B. Potem q pytań w postaci x A = ? B: ile jednostek B to x jednostek A?',
                'Przeliczniki łączą się w łańcuchy: z 1 cal = 2.54 cm i 1 m = 100 cm wynika, że 1 cal = 0.0254 m. Potraktuj jednostki jak wierzchołki grafu, a przeliczniki jak krawędzie: krawędź z A do B ma wagę b / a (tyle jednostek B ma jedna jednostka A), a krawędź z B do A — wagę a / b. Przeliczniki nie tworzą cykli, więc między dwiema jednostkami jest najwyżej jedna droga.',
                'Na każde pytanie odpowiedz wierszem x A = y B, w którym x jest zapisane tak jak w pytaniu, a y ma dokładnie 4 cyfry po kropce. Jeśli którejś jednostki nie ma w żadnym przeliczniku albo nie da się przejść od A do B, wypisz NIE DA SIE.'],
            input_format: ['Liczba m, potem m przeliczników a A = b B.', 'Liczba q, potem q pytań x A = ? B.'],
            output_format: ['Dla każdego pytania wiersz x A = y B albo NIE DA SIE.'],
            constraints: ['m od 1 do 100, q od 1 do 1000', 'a, b i x to liczby dodatnie: najwyżej 6 cyfr przed kropką i najwyżej 6 po niej', 'nazwy jednostek to małe litery; w przeliczniku A ≠ B, a przeliczniki nie tworzą cykli', 'każdy wynik y jest mniejszy niż 10^9'],
            examples: [{ input: '5\n1 km = 1000 m\n1 m = 100 cm\n1 cal = 2.54 cm\n1 mila = 1.609344 km\n1 h = 60 min\n5\n5 mila = ? km\n12 cal = ? m\n3 km = ? mila\n2 h = ? cm\n2.5 h = ? min', note: 'Droga od cali do metrów: cal → cm (waga 2.54) → m (waga 1 / 100), więc 1 cal = 0.0254 m, a 12 cali = 0.3048 m. Godzin z centymetrami nie łączy żaden łańcuch przeliczników.' }],
            hint: R`Graf: map<string, vector<pair<string, double>>> sasiedzi; przy a A = b B dodaj sasiedzi[A].push_back({B, b / a}) i sasiedzi[B].push_back({A, a / b}). Na pytanie zrób BFS od A z map<string, double> wsp: wsp[A] = 1, a nieodwiedzony sąsiad v jednostki u dostaje wsp[v] = wsp[u] * waga. Jeśli B dostało wartość, wypisz x * wsp[B] przez fixed << setprecision(4). Liczbę x wczytaj jako string, żeby wypisać ją bez zmian, a do rachunków zamień ją stringstreamem na double.`,
            tests: (r) => {
                const liczbaTxt = () => {
                    const t = r.int(0, 4);
                    if (t === 0) return String(r.int(1, 10));
                    if (t === 1) return String(r.int(1, 1000));
                    const d = r.int(1, 3);
                    return (r.int(1, 99999) / 10 ** d).toFixed(d).replace(/\.?0+$/, '');
                };
                const gen = (drzewa, q, pNieznana) => {
                    const fakty = [];
                    for (const wezly of drzewa) {
                        for (let i = 1; i < wezly.length; i++) {
                            const j = r.int(0, i - 1);
                            const [A, B] = r() < 0.5 ? [wezly[i], wezly[j]] : [wezly[j], wezly[i]];
                            fakty.push([r() < 0.6 ? '1' : liczbaTxt(), A, liczbaTxt(), B]);
                        }
                    }
                    const F = r.shuffle(fakty);
                    const licz = grafJednostek(F.map(([a, A, b, B]) => [Number(a), A, Number(b), B]));
                    const wszystkie = drzewa.flat(), pyt = [];
                    for (let proby = 0; pyt.length < q && proby < 100 * q; proby++) {
                        const A = r() < pNieznana ? r.pick(['parsek', 'wiorsta', 'lokiec']) : r.pick(wszystkie);
                        const B = r() < 0.05 ? A : r.pick(wszystkie), x = liczbaTxt(), f = licz(A, B);
                        if (f !== null && !(Number(x) * f < 1e9 && safe(Number(x) * f, 4))) continue;
                        pyt.push(`${x} ${A} = ? ${B}`);
                    }
                    return [String(F.length), ...F.map(([a, A, b, B]) => `${a} ${A} = ${b} ${B}`), String(pyt.length), ...pyt].join('\n');
                };
                const nazwy = (n) => {
                    const s = new Set();
                    while (s.size < n) { const w = P.litery(r, 2, 6); if (!['parsek', 'wiorsta', 'lokiec'].includes(w)) s.add(w); }
                    return [...s];
                };
                const duze = nazwy(75);
                return [gen([duze.slice(0, 30), duze.slice(30, 55), duze.slice(55)], 500, 0.03),
                    gen([nazwy(10)], 200, 0),
                    gen([['a', 'b'], ['c', 'd'], ['e', 'f']], 50, 0.1),
                    gen([nazwy(101)], 300, 0.02),
                    '12\n1 km = 1000 m\n1 m = 100 cm\n1 cm = 10 mm\n1 cal = 2.54 cm\n1 stopa = 12 cal\n1 jard = 3 stopa\n1 mila = 1760 jard\n1 kg = 1000 g\n1 funt = 453.59237 g\n16 uncja = 1 funt\n1 h = 60 min\n1 min = 60 s\n11\n1 mila = ? km\n5 stopa = ? m\n2 funt = ? kg\n3 h = ? s\n1 kg = ? uncja\n100 m = ? jard\n1 mm = ? mila\n5 km = ? kg\n7 m = ? m\n1 parsek = ? km\n1 parsek = ? parsek'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 1, 100)) return 'dane';
                const m = Number(l[0]);
                if (!czyN(l[m + 1], 1, 1000) || l.length !== m + 2 + Number(l[m + 1])) return 'dane';
                const rodzic = new Map(), fakty = [];
                const znajdz = (x) => { while (rodzic.get(x) !== x) x = rodzic.get(x); return x; };
                for (const w of l.slice(1, m + 1)) {
                    const t = RE_FAKT.exec(w);
                    if (!t || Number(t[1]) <= 0 || Number(t[3]) <= 0 || t[2] === t[4]) return 'dane';
                    for (const u of [t[2], t[4]]) if (!rodzic.has(u)) rodzic.set(u, u);
                    const a = znajdz(t[2]), b = znajdz(t[4]);
                    if (a === b) return 'dane';
                    rodzic.set(a, b);
                    fakty.push([Number(t[1]), t[2], Number(t[3]), t[4]]);
                }
                const licz = grafJednostek(fakty);
                return l.slice(m + 2).every((w) => {
                    const t = RE_PYT.exec(w);
                    if (!t || Number(t[1]) <= 0) return false;
                    const f = licz(t[2], t[3]);
                    return f === null || (Number(t[1]) * f < 1e9 && safe(Number(t[1]) * f, 4));
                }) ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), m = Number(l[0]);
                const licz = grafJednostek(l.slice(1, m + 1).map((w) => { const t = RE_FAKT.exec(w); return [Number(t[1]), t[2], Number(t[3]), t[4]]; }));
                return l.slice(m + 2).map((w) => {
                    const t = RE_PYT.exec(w), f = licz(t[2], t[3]);
                    return f === null ? 'NIE DA SIE' : `${t[1]} ${t[2]} = ${fx(Number(t[1]) * f, 4)} ${t[3]}`;
                }).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
int main() {
    int m;
    cin >> m;
    map<string, vector<pair<string, double>>> sasiedzi;
    for (int i = 0; i < m; i++) {
        double a, b;
        string A, B, znak;
        cin >> a >> A >> znak >> b >> B;
        sasiedzi[A].push_back({B, b / a});
        sasiedzi[B].push_back({A, a / b});
    }
    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        string xs, A, znak, pytajnik, B;
        cin >> xs >> A >> znak >> pytajnik >> B;
        double x;
        stringstream sx(xs);
        sx >> x;
        map<string, double> wsp;
        if (sasiedzi.count(A) && sasiedzi.count(B)) {
            queue<string> kolejka;
            wsp[A] = 1;
            kolejka.push(A);
            while (!kolejka.empty()) {
                string u = kolejka.front();
                kolejka.pop();
                for (auto &[v, waga] : sasiedzi[u]) {
                    if (wsp.count(v) == 0) {
                        wsp[v] = wsp[u] * waga;
                        kolejka.push(v);
                    }
                }
            }
        }
        if (wsp.count(B)) cout << xs << " " << A << " = " << fixed << setprecision(4) << x * wsp[B] << " " << B << "\n";
        else cout << "NIE DA SIE\n";
    }
    return 0;
}`,
        },
        {
            id: 'ss-b-final-zapytania', krok: 9, level: 'trudne',
            title: 'Wielki finał: zapytania do tabeli',
            short: 'SELECT imie, punkty WHERE punkty >= 75 ORDER BY punkty DESC — napisz małą bazę danych: wczytaj tabelę CSV i odpowiadaj na zapytania z filtrami, sortowaniem, COUNT i SUM.',
            tags: ["getline(ss, pole, ',')", 't >> x && !(t >> c)', 'stable_sort'],
            statement: ['Na koniec tematu — prawdziwa mała baza danych. Dostajesz tabelę w formacie CSV: liczbę wierszy n, nagłówek z nazwami kolumn i n wierszy danych. Kolumna jest liczbowa, gdy wszystkie jej wartości to liczby całkowite (sprawdź to strumieniem), a w przeciwnym razie jest tekstowa — wtedy każda jej wartość zawiera literę albo _. Potem dostajesz q zapytań w uproszczonym języku SQL.',
                'Zapytanie ma postać SELECT lista [WHERE warunek AND warunek …] [ORDER BY kolumna [DESC]] — części w nawiasach kwadratowych mogą nie wystąpić. Lista to * (wszystkie kolumny w kolejności z nagłówka), nazwy kolumn po przecinkach (np. imie, punkty), COUNT(*) albo SUM(kolumna). Warunek to kolumna, operator (=, !=, <, >, <= albo >=) i wartość, oddzielone spacjami; wiersz pasuje, gdy spełnia wszystkie warunki. Kolumny liczbowe porównujemy jak liczby, a tekstowe jak stringi.',
                'ORDER BY ustawia pasujące wiersze według podanej kolumny rosnąco, a z DESC — malejąco; wiersze o równych wartościach zostają w kolejności z tabeli. Bez ORDER BY wiersze idą w kolejności z tabeli.',
                'Odpowiedź: dla listy kolumn — wiersz z nazwami wybranych kolumn, potem pasujące wiersze (wartości oddzielone spacjami) i na koniec wierszy: k. Dla COUNT(*) — liczba pasujących wierszy, a dla SUM(kolumna) — suma wartości tej kolumny w pasujących wierszach (0, gdy nie pasuje żaden). Jeśli zapytanie używa kolumny, której nie ma w tabeli, albo liczy SUM z kolumny tekstowej, wypisz BLAD.'],
            input_format: ['Liczba n, nagłówek CSV i n wierszy danych.', 'Liczba q i q zapytań, po jednym w wierszu.'],
            output_format: ['Odpowiedzi na kolejne zapytania.'],
            constraints: ['n od 1 do 100, od 1 do 8 kolumn o różnych nazwach z małych liter i _', 'wartości bez spacji i przecinków; liczby całkowite od -10^9 do 10^9 — ich suma nie zmieści się w int',
                'q od 1 do 200; słowa kluczowe są pisane wielkimi literami i oddzielone pojedynczymi spacjami, a żadna wartość nie jest słowem kluczowym', 'w warunku na kolumnie liczbowej stoi liczba całkowita', 'wszystkie odpowiedzi mają razem najwyżej 2000 wierszy'],
            examples: [{ input: '6\nimie,klasa,wiek,punkty\nAla,1a,15,87\nOlek,2b,16,92\nKuba,1a,15,64\nEwa,3c,17,92\nIga,2b,16,75\nJan,1a,16,50\n8\nSELECT * WHERE klasa = 1a\nSELECT imie, punkty WHERE punkty >= 75 ORDER BY punkty DESC\nSELECT COUNT(*) WHERE wiek = 16 AND punkty < 80\nSELECT SUM(punkty) WHERE klasa != 1a\nSELECT imie ORDER BY imie\nSELECT COUNT(*) WHERE wiek > 9\nSELECT SUM(imie)\nSELECT nazwisko WHERE wiek > 15', note: 'Olek i Ewa mają po 92 punkty — przy DESC zostają w kolejności z tabeli. Kolumna wiek jest liczbowa, więc wiek > 9 porównuje liczby (jako stringi "15" < "9"!). imie jest tekstowa, więc SUM(imie) to BLAD, a kolumny nazwisko w ogóle nie ma.' }],
            hint: R`Zapytanie rozbij na słowa (while (ss >> s) t.push_back(s)) i idź po nich indeksem: najpierw sklej słowa listy aż do WHERE albo ORDER (przecinki zostaną w środku — rozetniesz je getline(..., ',')), potem trójki kolumna–operator–wartość oddzielone AND, na końcu ORDER BY. Najpierw sprawdź wszystkie nazwy kolumn (BLAD), potem zbierz numery pasujących wierszy, posortuj je stable_sort z lambdą i wypisz. Typ kolumny ustal raz, po wczytaniu tabeli: stringstream t(wartosc); t >> x && !(t >> c).`,
            tests: (r) => {
                const MIASTA1 = MIASTA.filter((x) => /^[A-Za-z]+$/.test(x));
                const uczniowie = (n) => ({
                    nag: ['imie', 'nazwisko', 'klasa', 'wiek', 'punkty', 'miasto'],
                    tab: Array.from({ length: n }, () => [r.pick(IMIONA), r.pick(NAZWISKA), `${r.int(1, 4)}${r.pick(['a', 'b', 'c'])}`, String(r.int(14, 19)), String(r.int(0, 100)), r.pick(MIASTA1)]),
                });
                const produkty = (n) => ({
                    nag: ['nazwa', 'kategoria', 'cena', 'sztuk', 'magazyn'],
                    tab: Array.from({ length: n }, () => [r.pick(PRODUKTY), r.pick(['owoce', 'warzywa', 'nabial', 'pieczywo', 'napoje', 'slodycze']), String(r.int(99, 99999)), String(r.int(0, 500)), r.pick(['A1', 'B2', 'C3', 'D4'])]),
                });
                const duze = (n) => ({
                    nag: ['id', 'kod', 'wartosc', 'zmiana', 'typ'],
                    tab: Array.from({ length: n }, (_, i) => [String(i + 1), `k_${P.litery(r, 1, 4)}`, String(r.int(-1000000000, 1000000000)), String(r.int(-1000, 1000)), r.pick(['x', 'y', 'z'])]),
                });
                const zestaw = (T, q) => {
                    const { nag, tab } = T;
                    const liczbowa = nag.map((_, j) => tab.every((w) => czyKanon(w[j])));
                    const liczb = nag.filter((_, j) => liczbowa[j]);
                    const kol = () => (r() < 0.05 ? r.pick(['wynik', 'cena_netto', 'nazwisko_panienskie', 'x']) : r.pick(nag));
                    const wartosc = (k) => {
                        const j = nag.indexOf(k);
                        if (j < 0) return r.pick(['5', 'abc']);
                        if (r() < 0.6) return r.pick(tab)[j];
                        if (liczbowa[j]) { const v = tab.map((w) => Number(w[j])); return String(r.int(Math.min(...v), Math.max(...v))); }
                        return P.litery(r, 1, 5);
                    };
                    const out = [];
                    let wierszy = 0, bajty = 0;
                    for (let proby = 0; out.length < q && proby < 20 * q; proby++) {
                        const t = r();
                        let lista;
                        if (t < 0.15) lista = '*';
                        else if (t < 0.3) lista = 'COUNT(*)';
                        else if (t < 0.45) lista = `SUM(${r() < 0.85 && liczb.length ? r.pick(liczb) : kol()})`;
                        else lista = Array.from({ length: r.int(1, 3) }, kol).join(r() < 0.5 ? ', ' : ',');
                        let s = `SELECT ${lista}`;
                        if (r() < 0.7) s += ' WHERE ' + Array.from({ length: r.int(1, 3) }, () => { const k = kol(); return `${k} ${r.pick(['=', '!=', '<', '>', '<=', '>='])} ${wartosc(k)}`; }).join(' AND ');
                        if (r() < 0.4) s += ` ORDER BY ${kol()}${r() < 0.5 ? ' DESC' : ''}`;
                        const odp = zapytanieSQL(nag, tab, liczbowa, s);
                        if (!odp) continue;
                        const b = odp.join('\n').length + 1;
                        if (wierszy + odp.length > 1900 || bajty + b > 24000) continue;
                        wierszy += odp.length; bajty += b;
                        out.push(s);
                    }
                    return [String(tab.length), nag.join(','), ...tab.map((w) => w.join(',')), String(out.length), ...out].join('\n');
                };
                return [zestaw(uczniowie(100), 200), zestaw(produkty(60), 150), zestaw(duze(100), 100), zestaw(uczniowie(1), 30),
                    '5\na,b_c,d\n10,x1,-5\n9,_y,7\n100,X1,0\n-3,x1,7\n10,ab,-1000000000\n12\nSELECT *\nSELECT d,a ORDER BY a\nSELECT d, a ORDER BY a DESC\nSELECT b_c ORDER BY b_c\nSELECT COUNT(*) WHERE a > 9\nSELECT SUM(d) WHERE b_c = x1\nSELECT SUM(d) WHERE a > 1000\nSELECT a WHERE b_c >= x AND b_c < y\nSELECT SUM(b_c)\nSELECT COUNT(*) ORDER BY zz\nSELECT a WHERE d != 7 ORDER BY d DESC\nSELECT a,a WHERE a <= -3',
                    '3\nliczba\n1000000000\n1000000000\n1000000000\n4\nSELECT SUM(liczba)\nSELECT SUM(liczba) WHERE liczba >= -1000000000\nSELECT liczba WHERE liczba = 999999999\nSELECT COUNT(*) WHERE liczba != 1000000000'];
            },
            check: (inp) => {
                const l = wiersze(inp);
                if (!czyN(l[0], 1, 100)) return 'dane';
                const n = Number(l[0]), nag = (l[1] || '').split(',');
                if (nag.length > 8 || new Set(nag).size !== nag.length || !nag.every((x) => /^[a-z_]+$/.test(x))) return 'dane';
                const tab = l.slice(2, n + 2).map((w) => w.split(','));
                const ok = (x) => (czyKanon(x) && Math.abs(Number(x)) <= 1e9) || /^[A-Za-z0-9_]*[A-Za-z_][A-Za-z0-9_]*$/.test(x);
                if (tab.length !== n || tab.some((w) => w.length !== nag.length || !w.every(ok))) return 'dane';
                const liczbowa = nag.map((_, j) => tab.every((w) => czyKanon(w[j])));
                if (nag.some((_, j) => !liczbowa[j] && tab.some((w) => czyKanon(w[j])))) return 'dane';
                if (!czyN(l[n + 2], 1, 200) || l.length !== n + 3 + Number(l[n + 2])) return 'dane';
                let wierszy = 0, bajty = 0;
                for (const s of l.slice(n + 3)) {
                    const odp = zapytanieSQL(nag, tab, liczbowa, s);
                    if (!odp) return 'dane';
                    wierszy += odp.length; bajty += odp.join('\n').length + 1;
                }
                return wierszy <= 2000 && bajty <= 25000 ? null : 'dane';
            },
            solve: (inp) => {
                const l = wiersze(inp), n = Number(l[0]), nag = l[1].split(',');
                const tab = l.slice(2, n + 2).map((w) => w.split(','));
                const liczbowa = nag.map((_, j) => tab.every((w) => czyKanon(w[j])));
                return l.slice(n + 3).flatMap((s) => zapytanieSQL(nag, tab, liczbowa, s)).join('\n');
            },
            cpp: R`
#include <bits/stdc++.h>
using namespace std;
// Czy napis jest liczbą całkowitą? Jeśli tak, wpisuje ją do x.
bool czyLiczba(const string &s, long long &x) {
    stringstream t(s);
    char c;
    return (t >> x) && !(t >> c);
}
bool spelnia(int porownanie, const string &op) {
    if (op == "=") return porownanie == 0;
    if (op == "!=") return porownanie != 0;
    if (op == "<") return porownanie < 0;
    if (op == ">") return porownanie > 0;
    if (op == "<=") return porownanie <= 0;
    return porownanie >= 0;
}
int main() {
    int n;
    cin >> n;
    string linia, pole;
    getline(cin >> ws, linia);
    vector<string> nazwy;
    stringstream sn(linia);
    while (getline(sn, pole, ',')) nazwy.push_back(pole);
    int k = nazwy.size();
    map<string, int> indeks;
    for (int j = 0; j < k; j++) indeks[nazwy[j]] = j;
    vector<vector<string>> tab(n);
    vector<vector<long long>> liczby(n, vector<long long>(k, 0));
    vector<bool> liczbowa(k, true);
    for (int i = 0; i < n; i++) {
        getline(cin >> ws, linia);
        stringstream ss(linia);
        while (getline(ss, pole, ',')) tab[i].push_back(pole);
        for (int j = 0; j < k; j++)
            if (!czyLiczba(tab[i][j], liczby[i][j])) liczbowa[j] = false;
    }
    int q;
    cin >> q;
    for (int z = 0; z < q; z++) {
        getline(cin >> ws, linia);
        stringstream ss(linia);
        vector<string> t;
        string s;
        while (ss >> s) t.push_back(s);
        int m = t.size(), i = 1;
        // lista: słowa aż do WHERE albo ORDER, sklejone bez spacji
        string lista = "";
        while (i < m && t[i] != "WHERE" && t[i] != "ORDER") lista += t[i++];
        vector<vector<string>> warunki;
        if (i < m && t[i] == "WHERE") {
            i++;
            while (true) {
                warunki.push_back({t[i], t[i + 1], t[i + 2]});
                i += 3;
                if (i < m && t[i] == "AND") i++;
                else break;
            }
        }
        string kolSort = "";
        bool malejaco = false;
        if (i < m && t[i] == "ORDER") {
            kolSort = t[i + 2];
            malejaco = (i + 3 < m);
        }
        bool blad = false;
        int tryb = 0, kolSum = -1;  // tryb: 0 - wiersze, 1 - COUNT, 2 - SUM
        vector<int> wybrane;
        if (lista == "COUNT(*)") tryb = 1;
        else if (lista.substr(0, 4) == "SUM(") {
            tryb = 2;
            string nazwa = lista.substr(4, lista.size() - 5);
            if (indeks.count(nazwa) == 0 || !liczbowa[indeks[nazwa]]) blad = true;
            else kolSum = indeks[nazwa];
        } else if (lista == "*") {
            for (int j = 0; j < k; j++) wybrane.push_back(j);
        } else {
            stringstream sl(lista);
            string nazwa;
            while (getline(sl, nazwa, ',')) {
                if (indeks.count(nazwa) == 0) blad = true;
                else wybrane.push_back(indeks[nazwa]);
            }
        }
        for (auto &w : warunki)
            if (indeks.count(w[0]) == 0) blad = true;
        if (kolSort != "" && indeks.count(kolSort) == 0) blad = true;
        if (blad) {
            cout << "BLAD\n";
            continue;
        }
        vector<int> pasuja;
        for (int r = 0; r < n; r++) {
            bool ok = true;
            for (auto &w : warunki) {
                int j = indeks[w[0]], por;
                if (liczbowa[j]) {
                    long long v;
                    czyLiczba(w[2], v);
                    por = (liczby[r][j] < v ? -1 : (liczby[r][j] > v ? 1 : 0));
                } else {
                    por = (tab[r][j] < w[2] ? -1 : (tab[r][j] > w[2] ? 1 : 0));
                }
                if (!spelnia(por, w[1])) ok = false;
            }
            if (ok) pasuja.push_back(r);
        }
        if (kolSort != "") {
            int j = indeks[kolSort];
            stable_sort(pasuja.begin(), pasuja.end(), [&](int a, int b) {
                if (malejaco) swap(a, b);
                if (liczbowa[j]) return liczby[a][j] < liczby[b][j];
                return tab[a][j] < tab[b][j];
            });
        }
        if (tryb == 1) cout << pasuja.size() << "\n";
        else if (tryb == 2) {
            long long suma = 0;
            for (int r : pasuja) suma += liczby[r][kolSum];
            cout << suma << "\n";
        } else {
            for (int j = 0; j < (int)wybrane.size(); j++) cout << (j > 0 ? " " : "") << nazwy[wybrane[j]];
            cout << "\n";
            for (int r : pasuja) {
                for (int j = 0; j < (int)wybrane.size(); j++) cout << (j > 0 ? " " : "") << tab[r][wybrane[j]];
                cout << "\n";
            }
            cout << "wierszy: " << pasuja.size() << "\n";
        }
    }
    return 0;
}`,
        },
    ];
};
