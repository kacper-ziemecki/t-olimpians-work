// Słowa o danym początku tworzą przedział w porządku słownikowym, a słowa o danym końcu w porządku odwróconych słów,
// więc pary (początek, koniec) liczymy drzewem Fenwicka. Za krótkie słowa, w których początek nachodzi na koniec,
// są wyznaczone przez długość nakładki, dlatego odejmujemy je po haszach.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;
const ull MOD = (1ULL << 61) - 1, BAZA = 911382323ULL * 1000003ULL + 12345;

ull mnoz(ull a, ull b) {
    __uint128_t x = (__uint128_t)a * b;
    ull r = (ull)(x & MOD) + (ull)(x >> 61);
    return r >= MOD ? r - MOD : r;
}
ull dodaj(ull a, ull b) { a += b; return a >= MOD ? a - MOD : a; }

vector<ull> potega(1, 1);
vector<ull> hasze(const string &s) {     // h[i]: hasz pierwszych i liter
    vector<ull> h(s.size() + 1, 0);
    for (size_t i = 0; i < s.size(); i++) h[i + 1] = dodaj(mnoz(h[i], BAZA), s[i]);
    while (potega.size() <= s.size()) potega.push_back(mnoz(potega.back(), BAZA));
    return h;
}
ull wytnij(const vector<ull> &h, int l, int r) { return dodaj(h[r], MOD - mnoz(h[l], potega[r - l])); }

// przedział [a, b) słów z posortowanej listy zaczynających się od p
pair<int, int> zakres(const vector<string> &t, const string &p) {
    int a = partition_point(t.begin(), t.end(), [&](const string &x) { return x.compare(0, p.size(), p) < 0; }) - t.begin();
    int b = partition_point(t.begin() + a, t.end(), [&](const string &x) { return x.compare(0, p.size(), p) == 0; }) - t.begin();
    return {a, b};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<string> w(n);
    for (auto &x : w) cin >> x;
    sort(w.begin(), w.end());
    unordered_map<ull, int> slowa;
    for (auto &x : w) slowa[hasze(x).back()]++;

    vector<pair<string, int>> odw(n);     // odwrócone słowo i jego miejsce w porządku słownikowym
    for (int i = 0; i < n; i++) odw[i] = {string(w[i].rbegin(), w[i].rend()), i};
    sort(odw.begin(), odw.end());
    vector<string> tyl(n);
    for (int i = 0; i < n; i++) tyl[i] = move(odw[i].first);

    struct Zdarzenie { int a, b, zap, znak; };
    vector<vector<Zdarzenie>> zdarzenia(n + 1);
    vector<long long> wynik(q, 0);
    for (int i = 0; i < q; i++) {
        string wz;
        cin >> wz;
        size_t g = wz.find('*');
        string p = wz.substr(0, g), k = wz.substr(g + 1), kOdw(k.rbegin(), k.rend());
        auto [a, b] = zakres(w, p);
        auto [c, d] = zakres(tyl, kOdw);
        if (a == b || c == d) continue;
        zdarzenia[d].push_back({a, b, i, 1});
        zdarzenia[c].push_back({a, b, i, -1});
        // nakładka długości o: koniec p jest początkiem k
        vector<ull> hp = hasze(p), hk = hasze(k);
        int lp = p.size(), lk = k.size();
        for (int o = 1; o <= min(lp, lk); o++) {
            if (wytnij(hp, lp - o, lp) != hk[o]) continue;
            auto it = slowa.find(dodaj(mnoz(hp[lp], potega[lk - o]), wytnij(hk, o, lk)));
            if (it != slowa.end()) wynik[i] -= it->second;
        }
    }

    vector<int> drzewo(n + 1, 0);
    auto suma = [&](int i) { int s = 0; for (; i > 0; i -= i & -i) s += drzewo[i]; return s; };
    for (int i = 0; i <= n; i++) {
        for (auto &z : zdarzenia[i]) wynik[z.zap] += z.znak * (suma(z.b) - suma(z.a));
        if (i < n) for (int j = odw[i].second + 1; j <= n; j += j & -j) drzewo[j]++;
    }
    for (long long x : wynik) cout << x << "\n";
    return 0;
}
