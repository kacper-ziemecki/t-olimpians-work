#!/usr/bin/env node
/*
 * Sprawdzarka kodu C++ z prezentacji o Trie. Składa fragmenty z pdf-src/trie/kod.js (dokładnie ten tekst,
 * który jest na slajdach) w pełne programy, kompiluje je i uruchamia na godbolt.org (Compiler Explorer,
 * g++ 14, -O2 -std=gnu++17 -Wall) i porównuje wyjście z oczekiwanym:
 *   — przykłady ze slajdów (te same liczby, które prezentacje sprawdzają w JS),
 *   — losowe testy porównywane z rozwiązaniem siłowym (w C++ albo tutaj, w JS).
 *
 *     node pdf-src/trie/sprawdz-kod.js          — wszystkie programy
 *     node pdf-src/trie/sprawdz-kod.js 5 10     — tylko programy z części 5 i 10
 *
 * Na godbolt trafia wyłącznie kod z kod.js i testy wygenerowane tutaj.
 */
const K = require('./kod');

const NAGLOWEK = '#include <bits/stdc++.h>\nusing namespace std;\n';

// Wspólne dla programów z losowymi testami po stronie C++: licznik błędów i podsumowanie.
const LOSOWE = `
int zle = 0;
void sprawdz(bool ok, const string& co) {
    if (!ok && zle++ < 5) cout << "ZLE: " << co << "\\n";
}
void podsumuj() { cout << "losowe: " << (zle ? "ZLE " + to_string(zle) : string("OK")) << "\\n"; }
`;

// Deterministyczny generator dla testów liczonych w JS.
function rng(seed) {
    let a = seed >>> 0;
    return (n) => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return (((t ^ (t >>> 14)) >>> 0) % n);
    };
}
const slowo = (los, alfabet, min, max) => {
    let s = '';
    const L = min + los(max - min + 1);
    for (let i = 0; i < L; i++) s += alfabet[los(alfabet.length)];
    return s;
};

// ---------------------------------------------------------------- część 5: Phone List (stdin)
function phoneList() {
    const los = rng(5);
    const testy = [['911', '97625999', '91125426'], ['113', '12340', '123440', '12345', '98346']];
    for (let t = 0; t < 300; t++) {
        const n = 1 + los(7);
        testy.push(Array.from({ length: n }, () => slowo(los, '012', 1, 5)));
    }
    const odp = testy.map((nr) => (nr.some((a, i) => nr.some((b, j) => i !== j && b.startsWith(a))) ? 'NO' : 'YES'));
    if (odp[0] !== 'NO' || odp[1] !== 'YES') throw new Error('przykład Phone List');
    return {
        stdin: `${testy.length}\n` + testy.map((nr) => `${nr.length}\n${nr.join('\n')}\n`).join(''),
        oczekiwane: odp.join('\n'),
    };
}

// ---------------------------------------------------------------- część 7: sklejanie (stdin)
function sklejanie(slowa, zapytania) {
    const s = new Set(slowa);
    const odp = zapytania.map((X) => {
        if (s.has(X)) return 'TAK';
        for (let k = 1; k < X.length; k++) if (s.has(X.slice(0, k)) && s.has(X.slice(k))) return 'TAK';
        return 'NIE';
    });
    return {
        stdin: `${slowa.length}\n${slowa.join('\n')}\n${zapytania.length}\n${zapytania.join('\n')}\n`,
        oczekiwane: odp.join('\n'),
    };
}
function sklejanieLosowe() {
    const los = rng(7);
    const slowa = Array.from({ length: 14 }, () => slowo(los, 'ab', 1, 4));
    const zap = Array.from({ length: 400 }, () => slowo(los, 'ab', 1, 8));
    return sklejanie(slowa, zap);
}

// ---------------------------------------------------------------- programy
const PROGRAMY = [
    {
        czesc: [1],
        nazwa: 'część 1: siłowo, set, sortowanie + lower_bound',
        zrodlo: `${NAGLOWEK}${LOSOWE}
pair<bool, int> silowo(vector<string> slowa, string X) {
    int n = slowa.size();
${K.SILOWO}
    return {jest, ile};
}
pair<bool, bool> zbior(vector<string> slowa, string X) {
${K.ZBIOR}
    return {jest, jest2};
}
pair<bool, int> posortowane(vector<string> slowa, string X) {
${K.SORT_BS}
    return {jest, ile};
}
int main() {
    vector<string> s = {"abcd", "abce", "abcef", "abceh", "bac", "cda"};
    auto a = silowo(s, "abce"), c = posortowane(s, "abce");
    auto b = zbior(s, "abce");
    cout << a.first << " " << a.second << " " << b.first << b.second << " " << c.first << " " << c.second << "\\n";
    mt19937 rng(7);
    for (int t = 0; t < 3000; t++) {
        vector<string> w(rng() % 8 + 1);
        for (auto& x : w) for (int i = rng() % 4; i >= 0; i--) x += char('a' + rng() % 3);
        string X;
        for (int i = rng() % 3; i >= 0; i--) X += char('a' + rng() % 3);
        auto p = silowo(w, X), r = posortowane(w, X);
        auto z = zbior(w, X);
        sprawdz(p == r && z.first == p.first && z.second == p.first, "X = " + X);
    }
    podsumuj();
}
`,
        oczekiwane: '1 3 11 1 3\nlosowe: OK',
    },
    {
        czesc: [2, 3],
        nazwa: 'części 2–3: Trie na napisach (dodaj, szukaj, prefiks, usuń)',
        zrodlo: `${NAGLOWEK}${LOSOWE}
namespace prosty {
${K.WEZEL_PROSTY}
}
namespace szkielet {
${K.WEZEL}
${K.SZKIELET}
}
${K.WEZEL}

struct Trie {
    Wezel* korzen = new Wezel();
${K.DODAJ}
${K.SZUKAJ}
${K.PREFIKS}
${K.ZWOLNIJ}
${K.USUN}
};

int main() {
    prosty::Wezel p;
    bool pusty = !p.koniec && p.ileKonczy == 0;
    for (int i = 0; i < 26; i++) pusty = pusty && p.dzieci[i] == nullptr;
    szkielet::Trie sz;
    cout << "prosty " << pusty << " " << (sz.korzen != nullptr) << "\\n";
    Trie t;
    for (string s : {"kot", "kos", "kosz", "pies"}) t.dodaj(s);
    cout << t.szukaj("kos") << t.szukaj("ko") << t.szukaj("kr") << " " << t.ileZPrefiksem("ko") << " " << t.ileZPrefiksem("kos") << "\\n";
    t.dodaj("kosa");
    cout << t.ileZPrefiksem("kos") << "\\n";
    cout << t.usun("kosz") << t.usun("kosz") << t.szukaj("kosz") << t.szukaj("kos") << " " << t.ileZPrefiksem("kos") << "\\n";
    mt19937 rng(11);
    for (int run = 0; run < 300; run++) {
        Trie T;
        multiset<string> M;
        for (int op = 0; op < 200; op++) {
            string s;
            for (int i = rng() % 4; i >= 0; i--) s += char('a' + rng() % 3);
            int typ = rng() % 4;
            if (typ == 0) { T.dodaj(s); M.insert(s); }
            else if (typ == 1) sprawdz(T.szukaj(s) == (M.count(s) > 0), "szukaj " + s);
            else if (typ == 2) {
                int ile = 0;
                for (auto& w : M) if (w.compare(0, s.size(), s) == 0) ile++;
                sprawdz(T.ileZPrefiksem(s) == ile, "prefiks " + s);
            } else {
                bool jest = M.count(s) > 0;
                if (jest) M.erase(M.find(s));
                sprawdz(T.usun(s) == jest, "usun " + s);
            }
        }
        T.zwolnij(T.korzen);
    }
    podsumuj();
}
`,
        oczekiwane: 'prosty 1 1\n100 3 2\n3\n1001 2\nlosowe: OK',
    },
    {
        czesc: [4],
        nazwa: 'część 4: Trie na tablicach',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.TABLICE}
${K.TABLICE_SZUKAJ}
int main() {
    for (string s : {"kot", "kos", "pas"}) dodaj(s);
    cout << wezly << " " << dzieci[0]['k' - 'a'] << dzieci[1]['o' - 'a'] << dzieci[2]['t' - 'a'] << dzieci[2]['s' - 'a']
         << dzieci[0]['p' - 'a'] << dzieci[5]['a' - 'a'] << dzieci[6]['s' - 'a'] << " " << szukaj("kos") << szukaj("ko") << " " << ileZPrefiksem("ko") << "\\n";
    multiset<string> M = {"kot", "kos", "pas"};
    mt19937 rng(13);
    for (int op = 0; op < 20000; op++) {
        string s;
        for (int i = rng() % 5; i >= 0; i--) s += char('a' + rng() % 3);
        int typ = rng() % 3;
        if (typ == 0) { dodaj(s); M.insert(s); }
        else if (typ == 1) sprawdz(szukaj(s) == (M.count(s) > 0), "szukaj " + s);
        else {
            int ile = 0;
            for (auto& w : M) if (w.compare(0, s.size(), s) == 0) ile++;
            sprawdz(ileZPrefiksem(s) == ile, "prefiks " + s);
        }
    }
    podsumuj();
}
`,
        oczekiwane: '8 1234567 10 2\nlosowe: OK',
    },
    Object.assign({
        czesc: [5],
        nazwa: 'część 5: Phone List (cały program, przykłady + 300 losowych testów)',
        zrodlo: `${NAGLOWEK}${K.PHONE_DODAJ}\n${K.PHONE_PREFIKS}\n${K.PHONE_MAIN}\n`,
    }, phoneList()),
    {
        czesc: [6],
        nazwa: 'część 6: Replace Words',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.REPLACE_DODAJ}
${K.REPLACE_RDZEN}
${K.REPLACE_SOL}
string silowo(const vector<string>& d, const string& zdanie) {
    stringstream ss(zdanie);
    string w, wynik;
    while (ss >> w) {
        string naj = w;
        for (auto& r : d)
            if (r.size() < naj.size() && w.compare(0, r.size(), r) == 0) naj = r;
        wynik += (wynik.empty() ? "" : " ") + naj;
    }
    return wynik;
}
int main() {
    Solution sol;
    vector<string> d1 = {"cat", "bat", "rat"}, d2 = {"a", "b", "c"}, d3 = {"ca", "cat", "bat"};
    cout << sol.replaceWords(d1, "the cattle was rattled by the battery") << "\\n";
    cout << sol.replaceWords(d2, "aadsfasf absbs bbab cadsfafs") << "\\n";
    cout << sol.replaceWords(d3, "cattle battery") << "\\n";
    mt19937 rng(17);
    for (int t = 0; t < 3000; t++) {
        vector<string> d(rng() % 5 + 1);
        for (auto& r : d) for (int i = rng() % 3; i >= 0; i--) r += char('a' + rng() % 3);
        string zdanie;
        for (int k = rng() % 6; k >= 0; k--) {
            string w;
            for (int i = rng() % 5; i >= 0; i--) w += char('a' + rng() % 3);
            zdanie += (zdanie.empty() ? "" : " ") + w;
        }
        sprawdz(sol.replaceWords(d, zdanie) == silowo(d, zdanie), zdanie);
    }
    podsumuj();
}
`,
        oczekiwane: 'the cat was rat by the bat\na a b c\nca bat\nlosowe: OK',
    },
    Object.assign({
        czesc: [7],
        nazwa: 'część 7: sklejanie słów — przykład ze slajdów',
        zrodlo: `${NAGLOWEK}${K.SKLEJ_TRIE}\n${K.SKLEJ_ZAPYTANIE}\n${K.SKLEJ_MAIN}\n`,
    }, sklejanie(['abac', 'aba', 'abacd', 'afgh', 'aafgh'], ['abac', 'abacdaafgh', 'ab', 'cba'])),
    Object.assign({
        czesc: [7],
        nazwa: 'część 7: sklejanie słów — 400 losowych zapytań',
        zrodlo: `${NAGLOWEK}${K.SKLEJ_TRIE}\n${K.SKLEJ_ZAPYTANIE}\n${K.SKLEJ_MAIN}\n`,
    }, sklejanieLosowe()),
    {
        czesc: [8],
        nazwa: 'część 8: prefiks i sufiks naraz (WordFilter)',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.PS_DODAJ}
${K.PS_ZEJDZ}
${K.PS_FILTER}
${K.PS_F}
int silowo(const vector<string>& w, const string& p, const string& s) {
    for (int i = (int)w.size() - 1; i >= 0; i--)
        if (w[i].size() >= p.size() && w[i].size() >= s.size() && w[i].compare(0, p.size(), p) == 0
            && w[i].compare(w[i].size() - s.size(), s.size(), s) == 0) return i;
    return -1;
}
int main() {
    vector<string> w = {"abad", "acde", "bcdeg", "bcdfg", "ccdhg"}, w2 = {"apple"};
    WordFilter F(w), G(w2);
    cout << F.f("ab", "d") << " " << F.f("bcd", "g") << " " << F.f("bc", "h") << " " << F.f("ca", "hg") << " " << G.f("a", "e") << "\\n";
    mt19937 rng(19);
    for (int t = 0; t < 400; t++) {
        vector<string> slowa(rng() % 10 + 1);
        for (auto& x : slowa) for (int i = rng() % 4; i >= 0; i--) x += char('a' + rng() % 2);
        WordFilter W(slowa);
        for (int z = 0; z < 20; z++) {
            string p, s;
            for (int i = rng() % 4; i > 0; i--) p += char('a' + rng() % 2);
            for (int i = rng() % 4; i > 0; i--) s += char('a' + rng() % 2);
            sprawdz(W.f(p, s) == silowo(slowa, p, s), p + " / " + s);
        }
    }
    podsumuj();
}
`,
        oczekiwane: '0 3 -1 -1 0\nlosowe: OK',
    },
    {
        czesc: [9],
        nazwa: 'część 9: Trie binarne (dodaj, szukaj, liście po kolei)',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.BIN_WEZEL}
${K.BIN_DODAJ}
${K.BIN_SZUKAJ}
vector<int> wLisciach;
void dfs(Wezel* v, int d, int x) {
    if (d == BITY) { for (int k = 0; k < v->ileKonczy; k++) wLisciach.push_back(x); return; }
    for (int b = 0; b < 2; b++) if (v->dzieci[b]) dfs(v->dzieci[b], d + 1, x * 2 + b);
}
int main() {
    for (int x : {5, 2, 7, 10}) dodaj(x);
    cout << szukaj(7) << szukaj(6) << szukaj(5) << szukaj(0) << "\\n";
    multiset<int> M = {5, 2, 7, 10};
    mt19937 rng(23);
    for (int op = 0; op < 20000; op++) {
        int x = (op % 2) ? (int)(rng() % 64) : (int)(rng() % (1 << 30));
        if (rng() % 2) { dodaj(x); M.insert(x); }
        else sprawdz(szukaj(x) == (M.count(x) > 0), "szukaj " + to_string(x));
    }
    dfs(korzen, 0, 0);
    sprawdz(wLisciach == vector<int>(M.begin(), M.end()), "liscie nie sa posortowane");
    podsumuj();
}
`,
        oczekiwane: '1010\nlosowe: OK',
    },
    {
        czesc: [10],
        nazwa: 'część 10: maksymalny XOR (pary, podtablica, zapytania z limitem)',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.XOR_DODAJ}
${K.XOR_NAJLEPSZY}
${K.XOR_SOL}
${K.XOR_PODTABLICA}
vector<int> maximizeXor(vector<int> a, vector<vector<int>> queries) {
    int n = a.size(), q = queries.size();
    vector<int> x(q), m(q), kol(q), odp(q);
    for (int i = 0; i < q; i++) { x[i] = queries[i][0]; m[i] = queries[i][1]; kol[i] = i; }
${K.XOR_ZAPYTANIA}
    return odp;
}
int main() {
    Solution s;
    vector<int> a = {3, 10, 5, 25, 2, 8}, b = {1, 2, 3, 4};
    cout << s.findMaximumXOR(a) << " " << maxXorPodtablicy(b) << "\\n";
    for (auto r : {maximizeXor({0, 1, 2, 3, 4}, {{3, 1}, {1, 3}, {5, 6}}), maximizeXor({5, 2, 4, 6, 6, 3}, {{12, 4}, {8, 1}, {6, 3}})}) {
        for (int i = 0; i < (int)r.size(); i++) cout << (i ? " " : "") << r[i];
        cout << "\\n";
    }
    mt19937 rng(29);
    for (int t = 0; t < 600; t++) {
        bool male = t % 2;
        auto los = [&]() { return male ? (int)(rng() % 64) : (int)(rng() % (1u << 31)); };
        vector<int> v(rng() % 12 + 1);
        for (int& y : v) y = los();
        int naj = 0, najPod = 0;
        for (int i = 0; i < (int)v.size(); i++)
            for (int j = 0; j < (int)v.size(); j++) naj = max(naj, v[i] ^ v[j]);
        for (int i = 0; i < (int)v.size(); i++) {
            int p = 0;
            for (int j = i; j < (int)v.size(); j++) { p ^= v[j]; najPod = max(najPod, p); }
        }
        sprawdz(s.findMaximumXOR(v) == naj, "pary");
        sprawdz(maxXorPodtablicy(v) == najPod, "podtablica");
        vector<vector<int>> zap(rng() % 8 + 1);
        for (auto& z : zap) z = {los(), los()};
        auto odp = maximizeXor(v, zap);
        for (int i = 0; i < (int)zap.size(); i++) {
            int w = -1;
            for (int y : v) if (y <= zap[i][1]) w = max(w, zap[i][0] ^ y);
            sprawdz(odp[i] == w, "zapytanie");
        }
    }
    podsumuj();
}
`,
        oczekiwane: '28 7\n3 3 7\n15 -1 5\nlosowe: OK',
    },
    {
        czesc: [11],
        nazwa: 'część 11: maksymalny AND pary',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.AND_SOL}
int main() {
    cout << maxAnd({4, 11, 13, 14}) << " " << maxAnd({4, 8, 12, 16}) << " " << maxAnd({4, 8, 16, 2}) << "\\n";
    mt19937 rng(31);
    for (int t = 0; t < 3000; t++) {
        bool male = t % 2;
        vector<int> v(rng() % 10 + 2);
        for (int& y : v) y = male ? (int)(rng() % 64) : (int)(rng() % (1u << 31));
        int naj = 0;
        for (int i = 0; i < (int)v.size(); i++)
            for (int j = i + 1; j < (int)v.size(); j++) naj = max(naj, v[i] & v[j]);
        sprawdz(maxAnd(v) == naj, "and");
    }
    podsumuj();
}
`,
        oczekiwane: '12 8 0\nlosowe: OK',
    },
    {
        czesc: [12],
        nazwa: 'część 12: pary z XOR mniejszym od K (dwie fazy i na bieżąco)',
        zrodlo: `${NAGLOWEK}${LOSOWE}
${K.XK_DODAJ}
${K.XK_ILE}
namespace dwie_fazy {
${K.XK_PARY}
}
namespace na_biezaco {
${K.XK_NA_BIEZACO}
}
int main() {
    vector<int> a = {1, 2, 3, 5}, b = {3, 5, 6, 8};
    cout << dwie_fazy::liczPary(a, 5) << " " << na_biezaco::liczPary(a, 5) << " "
         << dwie_fazy::liczPary(b, 7) << " " << na_biezaco::liczPary(b, 7) << "\\n";
    mt19937 rng(37);
    for (int t = 0; t < 3000; t++) {
        bool male = t % 2;
        vector<int> v(rng() % 14 + 1);
        for (int& y : v) y = male ? (int)(rng() % 64) + 1 : (int)(rng() % (1 << 30));
        int k = male ? (int)(rng() % 128) + 1 : (int)(rng() % ((1 << 30) - 1)) + 1;  // 1 ≤ k < 2^BITY
        long long ile = 0;
        for (int i = 0; i < (int)v.size(); i++)
            for (int j = i + 1; j < (int)v.size(); j++) ile += (v[i] ^ v[j]) < k;
        sprawdz(dwie_fazy::liczPary(v, k) == ile && na_biezaco::liczPary(v, k) == ile, "k = " + to_string(k));
    }
    podsumuj();
}
`,
        oczekiwane: '4 4 3 3\nlosowe: OK',
    },
];

// ---------------------------------------------------------------- godbolt

async function godbolt(source, stdin) {
    let ostatni;
    for (const id of ['g142', 'g132']) {
        for (let proba = 0; proba < 3; proba++) {
            try {
                const res = await fetch(`https://godbolt.org/api/compiler/${id}/compile`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({
                        source,
                        options: {
                            userArguments: '-O2 -std=gnu++17 -Wall',
                            executeParameters: { args: [], stdin: stdin || '' },
                            compilerOptions: { executorRequest: true, skipAsm: true },
                            filters: { execute: true },
                        },
                        lang: 'c++',
                        allowStoreCodeDebug: false,
                    }),
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return await res.json();
            } catch (e) {
                ostatni = e;
                await new Promise((r) => setTimeout(r, 3000 * (proba + 1)));
            }
        }
    }
    throw ostatni;
}

const bezAnsi = (s) => String(s || '').replace(/\u001b\[[0-9;]*[A-Za-z]/g, '');
const linie = (arr) => (arr || []).map((x) => bezAnsi(x.text)).join('\n');

(async () => {
    const wybrane = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
    let bledy = 0;
    for (const p of PROGRAMY) {
        if (wybrane.length && !p.czesc.some((c) => wybrane.includes(c))) continue;
        const j = await godbolt(p.zrodlo, p.stdin);
        const build = j.buildResult || {};
        const ostrzezenia = linie(build.stderr).trim();
        if (build.code !== 0 && build.code != null) {
            bledy++;
            console.log(`BŁĄD KOMPILACJI  ${p.nazwa}\n${ostrzezenia.slice(0, 3000)}\n`);
            continue;
        }
        const wyjscie = linie(j.stdout).trim();
        const ok = wyjscie === p.oczekiwane.trim() && !j.timedOut && j.code === 0;
        if (!ok) bledy++;
        console.log(`${ok ? 'OK ' : 'ŹLE'}  ${p.nazwa}`);
        if (ostrzezenia) console.log(`     ostrzeżenia kompilatora:\n${ostrzezenia.slice(0, 2000)}`);
        if (!ok) {
            console.log(`     kod wyjścia ${j.code}${j.timedOut ? ', przekroczony czas' : ''}`);
            console.log(`     oczekiwano:\n${p.oczekiwane.slice(0, 600)}\n     jest:\n${wyjscie.slice(0, 600)}`);
            const err = linie(j.stderr).trim();
            if (err) console.log(`     stderr:\n${err.slice(0, 600)}`);
        }
    }
    console.log(bledy ? `\n${bledy} program(ów) z problemami` : '\nWszystkie programy działają.');
    process.exit(bledy ? 1 : 0);
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
