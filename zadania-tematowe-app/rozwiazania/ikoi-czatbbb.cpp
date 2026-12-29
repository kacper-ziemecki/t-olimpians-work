// Dla danych ostatnich k liter dopisywana litera jest zawsze ta sama, więc po O(n) krokach tekst zaczyna się powtarzać.
// Okna długości k rozpoznajemy haszem, a pozycje za początkiem okresu przeliczamy modulo okres.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;
const ull MOD = (1ULL << 61) - 1, B = 911382323177ULL;

ull razy(ull a, ull b) {
    __uint128_t x = (__uint128_t)a * b;
    ull w = (ull)(x & MOD) + (ull)(x >> 61);
    return w >= MOD ? w - MOD : w;
}

// tablica mieszająca: hasz okna -> kolejny numer
int bity = 4, numery = 0;
vector<ull> klucz;
vector<int> numer;

int numerOkna(ull h) {
    h++;                                               // 0 oznacza puste miejsce
    size_t p = (h * 11400714819323198485ULL) >> (64 - bity);
    while (klucz[p] && klucz[p] != h) p = (p + 1) & (klucz.size() - 1);
    if (!klucz[p]) klucz[p] = h, numer[p] = numery++;
    return numer[p];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    long long a, b;
    string s;
    cin >> n >> k >> a >> b >> s;
    while ((1 << bity) < 8 * n) bity++;
    klucz.assign(1 << bity, 0);
    numer.assign(1 << bity, 0);

    ull potega = 1, h = 0;
    for (int i = 0; i < k; i++) potega = razy(potega, B);
    auto dopisz = [&](char c) { h = (razy(h, B) + (unsigned char)c) % MOD; };
    auto usun = [&](char c) { h = (h + MOD - razy(potega, (unsigned char)c)) % MOD; };

    // ile[okno][litera]: ile razy w słowie S litera stoi zaraz za oknem
    int okna = n - k + 1;
    vector<array<int, 26>> ile(okna);
    for (int i = 0; i < k; i++) dopisz(s[i]);
    for (int i = k; i < n; i++) {
        ile[numerOkna(h)][s[i] - 'a']++;
        dopisz(s[i]);
        usun(s[i - k]);
    }

    vector<int> kiedy;                                 // długość słowa, gdy okno pojawiło się na końcu
    long long poczatek = 0, okres = 0;
    while ((long long)s.size() < b) {
        int id = numerOkna(h), dl = s.size();
        if (id >= (int)kiedy.size()) kiedy.resize(id + 1, 0);
        if (kiedy[id]) {
            poczatek = kiedy[id];
            okres = dl - poczatek;
            break;
        }
        kiedy[id] = dl;
        char c = 'a';
        if (id < okna) c += max_element(ile[id].begin(), ile[id].end()) - ile[id].begin();
        s += c;
        dopisz(c);
        usun(s[dl - k]);
    }

    string wy;
    for (long long p = a - 1; p < b; p++)
        wy += p < (long long)s.size() ? s[p] : s[poczatek + (p - poczatek) % okres];
    cout << wy << "\n";
    return 0;
}
