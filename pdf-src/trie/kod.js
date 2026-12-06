/*
 * Kod C++ z prezentacji o Trie — w jednym miejscu, żeby slajdy i sprawdzarka (pdf-src/trie/sprawdz-kod.js,
 * kompiluje i uruchamia programy na godbolt.org) używały dokładnie tego samego tekstu.
 * Wcięcia są usuwane przy wyświetlaniu (code() w prezentacja_lib.js robi dedent).
 * Każdy kawałek mieści się na jednym slajdzie: do ~18 linii i ~60 znaków w linii.
 */

// ---------------------------------------------------------------- część 1: bez Trie

const SILOWO = `
    // część 1: czy X jest w słowniku?
    bool jest = false;
    for (int i = 0; i < n; i++)
        if (slowa[i] == X) jest = true;

    // część 2: ile słów zaczyna się od X?
    int ile = 0;
    for (int i = 0; i < n; i++)
        if (slowa[i].substr(0, X.size()) == X) ile++;`;

const ZBIOR = `
    set<string> s(slowa.begin(), slowa.end());
    bool jest = s.count(X);          // O(log N · |X|)

    unordered_set<string> h(slowa.begin(), slowa.end());
    bool jest2 = h.count(X);         // średnio O(|X|)`;

const SORT_BS = `
    sort(slowa.begin(), slowa.end());     // raz, na start
    auto b = slowa.begin(), e = slowa.end();

    // część 1: czy X jest w słowniku?
    bool jest = binary_search(b, e, X);

    // część 2: słowa z prefiksem X to blok [X, X + '{')
    auto od = lower_bound(b, e, X);
    auto po = lower_bound(b, e, X + '{');
    int ile = po - od;`;

// ---------------------------------------------------------------- części 2–3: Trie na napisach

const WEZEL_PROSTY = `
    struct Wezel {
        Wezel* dzieci[26];  // dziecko po literze 'a' + c
        bool koniec;        // czy tu kończy się słowo?
        int ileKonczy;      // ile słów tu się kończy?

        Wezel() {
            for (int i = 0; i < 26; i++)
                dzieci[i] = nullptr;    // brak dzieci
            koniec = false;
            ileKonczy = 0;
        }
    };`;

const SZKIELET = `
    struct Trie {
        Wezel* korzen = new Wezel();    // pusty napis

        void dodaj(const string& s);
        bool szukaj(const string& s);
        int ileZPrefiksem(const string& p);
        bool usun(const string& s);
    };`;

const WEZEL = `
    struct Wezel {
        Wezel* dzieci[26];
        bool koniec;
        int ileKonczy;
        int ilePrzechodzi;   // NOWE: ile słów idzie tędy

        Wezel() {
            for (int i = 0; i < 26; i++)
                dzieci[i] = nullptr;
            koniec = false;
            ileKonczy = 0;
            ilePrzechodzi = 0;
        }
    };`;

const DODAJ = `
    void dodaj(const string& s) {
        Wezel* v = korzen;
        for (char ch : s) {
            int c = ch - 'a';             // litera → 0..25
            if (v->dzieci[c] == nullptr)  // brak krawędzi:
                v->dzieci[c] = new Wezel();
            v = v->dzieci[c];             // schodzimy niżej
            v->ilePrzechodzi++;           // słowo idzie tędy
        }
        v->koniec = true;                 // tu kończy się s
        v->ileKonczy++;
    }`;

const SZUKAJ = `
    bool szukaj(const string& s) {
        Wezel* v = korzen;
        for (char ch : s) {
            int c = ch - 'a';
            if (v->dzieci[c] == nullptr)
                return false;         // ścieżka się urywa
            v = v->dzieci[c];
        }
        return v->koniec;             // a czy to całe słowo?
    }`;

const PREFIKS = `
    int ileZPrefiksem(const string& p) {
        Wezel* v = korzen;
        for (char ch : p) {
            int c = ch - 'a';
            if (v->dzieci[c] == nullptr)
                return 0;         // nikt nie ma prefiksu p
            v = v->dzieci[c];
        }
        return v->ilePrzechodzi;  // licznik zrobił resztę
    }`;

const ZWOLNIJ = `
    // oddaje pamięć węzła v i wszystkich pod nim
    void zwolnij(Wezel* v) {
        if (v == nullptr) return;
        for (int c = 0; c < 26; c++) zwolnij(v->dzieci[c]);
        delete v;
    }`;

const USUN = `
    bool usun(const string& s) {
        if (!szukaj(s)) return false;  // nie ma czego usuwać
        Wezel* v = korzen;
        for (char ch : s) {
            int c = ch - 'a';
            Wezel* dziecko = v->dzieci[c];
            dziecko->ilePrzechodzi--;
            if (dziecko->ilePrzechodzi == 0) {
                zwolnij(dziecko);       // cała gałąź do kosza
                v->dzieci[c] = nullptr;
                return true;
            }
            v = dziecko;
        }
        v->ileKonczy--;
        if (v->ileKonczy == 0) v->koniec = false;
        return true;
    }`;

// ---------------------------------------------------------------- część 4: wersja tablicowa

const TABLICE = `
    const int MAXW = 1000001;     // 1 + suma długości słów
    int dzieci[MAXW][26];         // 0 = brak dziecka
    int ilePrzech[MAXW], ileKoncz[MAXW];
    int wezly = 1;                // węzeł 0 to korzeń

    void dodaj(const string& s) {
        int v = 0;
        for (char ch : s) {
            int c = ch - 'a';
            if (dzieci[v][c] == 0)
                dzieci[v][c] = wezly++;   // nowy numer
            v = dzieci[v][c];
            ilePrzech[v]++;
        }
        ileKoncz[v]++;
    }`;

const TABLICE_SZUKAJ = `
    bool szukaj(const string& s) {
        int v = 0;
        for (char ch : s) {
            v = dzieci[v][ch - 'a'];
            if (v == 0) return false;     // brak krawędzi
        }
        return ileKoncz[v] > 0;
    }

    int ileZPrefiksem(const string& p) {
        int v = 0;
        for (char ch : p) {
            v = dzieci[v][ch - 'a'];
            if (v == 0) return 0;
        }
        return ilePrzech[v];
    }`;

// ---------------------------------------------------------------- część 5: Phone List

const PHONE_DODAJ = `
    struct Wezel {
        Wezel* dzieci[10];       // cyfry 0–9
        int ilePrzechodzi = 0;   // ile numerów tędy idzie
        Wezel() {
            for (int i = 0; i < 10; i++) dzieci[i] = nullptr;
        }
    };

    void dodaj(Wezel* korzen, const string& s) {
        Wezel* v = korzen;
        for (char ch : s) {
            int c = ch - '0';             // cyfra → 0..9
            if (!v->dzieci[c]) v->dzieci[c] = new Wezel();
            v = v->dzieci[c];
            v->ilePrzechodzi++;
        }
    }`;

const PHONE_PREFIKS = `
    int ileZPrefiksem(Wezel* korzen, const string& p) {
        Wezel* v = korzen;
        for (char ch : p) {
            v = v->dzieci[ch - '0'];
            if (v == nullptr) return 0;
        }
        return v->ilePrzechodzi;
    }

    void zwolnij(Wezel* v) {
        if (v == nullptr) return;
        for (int c = 0; c < 10; c++) zwolnij(v->dzieci[c]);
        delete v;
    }`;

const PHONE_MAIN = `
    int main() {
        int t, n;
        cin >> t;
        while (t--) {
            cin >> n;
            Wezel* korzen = new Wezel();  // nowe co test!
            vector<string> nr(n);
            for (auto& s : nr) {          // FAZA 1
                cin >> s;
                dodaj(korzen, s);
            }
            bool spojna = true;
            for (auto& s : nr)            // FAZA 2
                if (ileZPrefiksem(korzen, s) > 1)
                    spojna = false;   // s to czyjś prefiks
            cout << (spojna ? "YES" : "NO") << "\\n";
            zwolnij(korzen);              // sprzątamy
        }
    }`;

// ---------------------------------------------------------------- część 6: Replace Words

const REPLACE_DODAJ = `
    struct Wezel {
        Wezel* dzieci[26];
        bool koniec = false;     // czy tu kończy się rdzeń
        Wezel() {
            for (int i = 0; i < 26; i++) dzieci[i] = nullptr;
        }
    };

    void dodaj(Wezel* korzen, const string& s) {
        Wezel* v = korzen;
        for (char ch : s) {
            int c = ch - 'a';
            if (!v->dzieci[c]) v->dzieci[c] = new Wezel();
            v = v->dzieci[c];
        }
        v->koniec = true;
    }`;

const REPLACE_RDZEN = `
    string najkrotszyRdzen(Wezel* korzen, const string& w) {
        Wezel* v = korzen;
        string rdzen = "";
        for (char ch : w) {
            v = v->dzieci[ch - 'a'];
            if (v == nullptr) return w;  // rdzenia brak
            rdzen += ch;
            if (v->koniec) return rdzen; // najkrótszy
        }
        return w;                // rdzenia brak
    }`;

const REPLACE_SOL = `
    class Solution {
    public:
        string replaceWords(vector<string>& dictionary,
                            string sentence) {
            Wezel* korzen = new Wezel();  // Trie z rdzeni
            for (auto& r : dictionary) dodaj(korzen, r);

            stringstream ss(sentence);    // po spacjach
            string w, wynik = "";
            while (ss >> w)
                wynik += najkrotszyRdzen(korzen, w) + " ";
            wynik.pop_back();             // ostatnia spacja
            return wynik;
        }
    };`;

// ---------------------------------------------------------------- część 7: sklejanie dwóch słów

const SKLEJ_TRIE = `
    struct Wezel {
        Wezel* dzieci[26];
        bool koniec = false;
        Wezel() {
            for (int i = 0; i < 26; i++) dzieci[i] = nullptr;
        }
    };
    Wezel* korzenPref = new Wezel();   // słowa normalnie
    Wezel* korzenSuf = new Wezel();    // słowa od tyłu

    void dodaj(Wezel* korzen, const string& s) {
        Wezel* v = korzen;
        for (char ch : s) {
            int c = ch - 'a';
            if (!v->dzieci[c]) v->dzieci[c] = new Wezel();
            v = v->dzieci[c];
        }
        v->koniec = true;
    }`;

const SKLEJ_ZAPYTANIE = `
    bool daSieSkleic(const string& X) {
        int m = X.size();
        vector<bool> pref(m, false), suf(m, false);
        Wezel* v = korzenPref;          // X od lewej
        for (int i = 0; i < m; i++) {
            v = v->dzieci[X[i] - 'a'];
            if (v == nullptr) break;
            if (v->koniec) pref[i] = true;  // X[0..i]
        }
        v = korzenSuf;                  // X od prawej
        for (int j = m - 1; j >= 0; j--) {
            v = v->dzieci[X[j] - 'a'];
            if (v == nullptr) break;
            if (v->koniec) suf[j] = true;   // X[j..m-1]
        }
        if (pref[m - 1]) return true;   // X to słowo
        for (int k = 0; k + 1 < m; k++)
            if (pref[k] && suf[k + 1]) return true;
        return false;
    }`;

const SKLEJ_MAIN = `
    int main() {
        int n, q;
        cin >> n;
        for (int i = 0; i < n; i++) {
            string s;
            cin >> s;
            dodaj(korzenPref, s);
            reverse(s.begin(), s.end());
            dodaj(korzenSuf, s);   // słowo od tyłu
        }
        cin >> q;
        while (q--) {
            string X;
            cin >> X;
            cout << (daSieSkleic(X) ? "TAK" : "NIE") << "\\n";
        }
    }`;

// ---------------------------------------------------------------- część 8: prefiks i sufiks naraz

const PS_DODAJ = `
    struct Wezel {
        Wezel* dzieci[26];
        vector<int> indeksy;  // numery słów, rosnąco
        Wezel() {
            for (int i = 0; i < 26; i++) dzieci[i] = nullptr;
        }
    };

    void dodaj(Wezel* korzen, const string& s, int nr) {
        Wezel* v = korzen;
        v->indeksy.push_back(nr);  // pusty prefiks
        for (char ch : s) {
            int c = ch - 'a';
            if (!v->dzieci[c]) v->dzieci[c] = new Wezel();
            v = v->dzieci[c];
            v->indeksy.push_back(nr);
        }
    }`;

const PS_ZEJDZ = `
    const vector<int>& zejdz(Wezel* korzen, const string& s) {
        static const vector<int> pusta;   // przeżyje funkcję
        Wezel* v = korzen;
        for (char ch : s) {
            v = v->dzieci[ch - 'a'];
            if (v == nullptr) return pusta;
        }
        return v->indeksy;
    }`;

const PS_FILTER = `
    class WordFilter {
        Wezel* pref = new Wezel();     // słowa normalnie
        Wezel* suf = new Wezel();      // słowa od tyłu
    public:
        WordFilter(vector<string>& words) {
            for (int i = 0; i < (int)words.size(); i++) {
                dodaj(pref, words[i], i);
                string r(words[i].rbegin(), words[i].rend());
                dodaj(suf, r, i);
            }
        }
        int f(string p, string s);
    };`;

const PS_F = `
    int WordFilter::f(string p, string s) {
        reverse(s.begin(), s.end());
        const vector<int>& P = zejdz(pref, p);
        const vector<int>& S = zejdz(suf, s);
        int i = (int)P.size() - 1, j = (int)S.size() - 1;
        while (i >= 0 && j >= 0) {  // od największych
            if (P[i] == S[j]) return P[i];
            if (P[i] > S[j]) i--;   // P[i] bez pary
            else j--;               // S[j] bez pary
        }
        return -1;
    }`;

// ---------------------------------------------------------------- część 9: Trie binarne

const BIN_WEZEL = `
    const int BITY = 30;   // liczby < 2^30 ≈ 10^9

    struct Wezel {
        Wezel* dzieci[2];  // [0] — bit 0, [1] — bit 1
        bool koniec;       // czy tu kończy się liczba
        int ileKonczy;     // ile liczb tu się kończy
        Wezel() {
            dzieci[0] = dzieci[1] = nullptr;
            koniec = false;
            ileKonczy = 0;
        }
    };
    Wezel* korzen = new Wezel();`;

const BIN_DODAJ = `
    void dodaj(int x) {
        Wezel* v = korzen;
        for (int i = BITY - 1; i >= 0; i--) {
            int b = (x >> i) & 1;     // i-ty bit x
            if (v->dzieci[b] == nullptr)
                v->dzieci[b] = new Wezel();
            v = v->dzieci[b];
        }
        v->koniec = true;
        v->ileKonczy++;
    }`;

const BIN_SZUKAJ = `
    bool szukaj(int x) {
        Wezel* v = korzen;
        for (int i = BITY - 1; i >= 0; i--) {
            int b = (x >> i) & 1;
            if (v->dzieci[b] == nullptr) return false;
            v = v->dzieci[b];
        }
        return v->koniec;
    }`;

// ---------------------------------------------------------------- część 10: maksymalny XOR

const XOR_DODAJ = `
    const int BITY = 31;      // liczby do 2^31 − 1

    struct Wezel {            // każda liczba ma BITY bitów,
        Wezel* dzieci[2] = {nullptr, nullptr};
    };                        // więc pole koniec niepotrzebne

    void dodaj(Wezel* korzen, int x) {
        Wezel* v = korzen;
        for (int i = BITY - 1; i >= 0; i--) {
            int b = (x >> i) & 1;
            if (!v->dzieci[b]) v->dzieci[b] = new Wezel();
            v = v->dzieci[b];
        }
    }`;

const XOR_NAJLEPSZY = `
    int najlepszyXor(Wezel* korzen, int x) {  // max x^y
        Wezel* v = korzen;
        int wynik = 0;
        for (int i = BITY - 1; i >= 0; i--) {
            int b = (x >> i) & 1;
            int chce = b ^ 1;     // przeciwny bit
            if (v->dzieci[chce]) {
                wynik |= (1 << i);
                v = v->dzieci[chce];
            } else {
                v = v->dzieci[b]; // ten na pewno jest
            }
        }
        return wynik;
    }`;

const XOR_SOL = `
    class Solution {
    public:
        int findMaximumXOR(vector<int>& nums) {
            Wezel* korzen = new Wezel();
            for (int x : nums)                 // FAZA 1
                dodaj(korzen, x);
            int ans = 0;
            for (int x : nums)                 // FAZA 2
                ans = max(ans, najlepszyXor(korzen, x));
            return ans;
        }
    };`;

const XOR_PODTABLICA = `
    int maxXorPodtablicy(vector<int>& a) {
        Wezel* korzen = new Wezel();
        dodaj(korzen, 0);              // P[0] = 0
        int p = 0, ans = 0;
        for (int x : a) {
            p ^= x;                    // p = P[i + 1]
            ans = max(ans, najlepszyXor(korzen, p));
            dodaj(korzen, p);
        }
        return ans;
    }`;

const XOR_ZAPYTANIA = `
    // zapytanie i: (x[i], m[i]); kol — numery zapytań
    sort(a.begin(), a.end());
    sort(kol.begin(), kol.end(),
         [&](int i, int j) { return m[i] < m[j]; });

    Wezel* korzen = new Wezel();
    int j = 0;
    for (int i : kol) {                // od najmniejszego m
        while (j < n && a[j] <= m[i])
            dodaj(korzen, a[j++]);  // a[j] ≤ m[i]
        odp[i] = (j == 0) ? -1 : najlepszyXor(korzen, x[i]);
    }`;

// ---------------------------------------------------------------- część 11: maksymalny AND

const AND_SOL = `
    int ileZawiera(int wzor, const vector<int>& a) {
        int ile = 0;
        for (int x : a)
            if ((x & wzor) == wzor) ile++;  // ma bity wzoru
        return ile;
    }

    int maxAnd(const vector<int>& a) {
        int wynik = 0;
        for (int bit = 30; bit >= 0; bit--) {
            int proba = wynik | (1 << bit);  // + ten bit
            if (ileZawiera(proba, a) >= 2)   // jest para
                wynik = proba;
        }
        return wynik;
    }`;

// ---------------------------------------------------------------- część 12: pary z XOR < K

const XK_DODAJ = `
    const int BITY = 30;

    struct Wezel {
        Wezel* dzieci[2] = {nullptr, nullptr};
        int ilePrzechodzi = 0;     // ile liczb w poddrzewie
    };

    void dodaj(Wezel* korzen, int x) {
        Wezel* v = korzen;
        for (int i = BITY - 1; i >= 0; i--) {
            int b = (x >> i) & 1;
            if (!v->dzieci[b]) v->dzieci[b] = new Wezel();
            v = v->dzieci[b];
            v->ilePrzechodzi++;
        }
    }`;

const XK_ILE = `
    int ileMniejszych(Wezel* korzen, int x, int k) {
        Wezel* v = korzen;               // ile y: x ^ y < k
        int ile = 0;
        for (int i = BITY - 1; i >= 0; i--) {
            int xb = (x >> i) & 1, kb = (k >> i) & 1;
            Wezel* ten = v->dzieci[xb];       // bit XOR = 0
            Wezel* inny = v->dzieci[xb ^ 1];  // bit XOR = 1
            if (kb == 1) {
                if (ten) ile += ten->ilePrzechodzi; // 0<1
                v = inny;                 // remis: 1 = 1
            } else {
                v = ten;                  // remis: 0 = 0
            }
            if (v == nullptr) break;
        }
        return ile;            // zostały y z x ^ y == k
    }`;

const XK_PARY = `
    long long liczPary(vector<int>& a, int k) {
        Wezel* korzen = new Wezel();
        long long wynik = 0;
        for (int x : a) dodaj(korzen, x);         // FAZA 1
        for (int x : a)                           // FAZA 2
            wynik += ileMniejszych(korzen, x, k);
        wynik -= (long long)a.size();  // pary (x, x): x ^ x = 0
        return wynik / 2;              // każda para 2 razy
    }`;

const XK_NA_BIEZACO = `
    long long liczPary(vector<int>& a, int k) {
        Wezel* korzen = new Wezel();
        long long wynik = 0;
        for (int x : a) {
            wynik += ileMniejszych(korzen, x, k);
            dodaj(korzen, x);    // x dopiero po liczeniu
        }
        return wynik;
    }`;

module.exports = {
    SILOWO, ZBIOR, SORT_BS,
    WEZEL_PROSTY, SZKIELET, WEZEL, DODAJ, SZUKAJ, PREFIKS, ZWOLNIJ, USUN,
    TABLICE, TABLICE_SZUKAJ,
    PHONE_DODAJ, PHONE_PREFIKS, PHONE_MAIN,
    REPLACE_DODAJ, REPLACE_RDZEN, REPLACE_SOL,
    SKLEJ_TRIE, SKLEJ_ZAPYTANIE, SKLEJ_MAIN,
    PS_DODAJ, PS_ZEJDZ, PS_FILTER, PS_F,
    BIN_WEZEL, BIN_DODAJ, BIN_SZUKAJ,
    XOR_DODAJ, XOR_NAJLEPSZY, XOR_SOL, XOR_PODTABLICA, XOR_ZAPYTANIA,
    AND_SOL,
    XK_DODAJ, XK_ILE, XK_PARY, XK_NA_BIEZACO,
};
