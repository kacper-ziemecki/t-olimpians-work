// Sito na przedziale [L, R] wykreśla liczby z dzielnikiem pierwszym do 10^6 (zostaje ich mało),
// a pozostałe sprawdzamy testem Millera-Rabina.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;

// a · b mod m bez liczb 128-bitowych (nie każdy kompilator je ma)
ull mnoz(ull a, ull b, ull m) {
    long long r = a * b - m * (ull)(1.0L / m * a * b);
    return r < 0 ? r + m : r >= (long long)m ? r - m : r;
}

ull poteguj(ull a, ull k, ull m) {
    ull w = 1;
    for (; k; k /= 2, a = mnoz(a, a, m)) if (k & 1) w = mnoz(w, a, m);
    return w;
}

// n nieparzyste, większe od 37; te podstawy wystarczą dla wszystkich liczb 64-bitowych
bool pierwsza(ull n) {
    ull d = n - 1;
    int s = 0;
    while (d % 2 == 0) d /= 2, s++;
    for (ull a : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37}) {
        ull x = poteguj(a, d, n);
        bool dobrze = x == 1 || x == n - 1;
        for (int i = 1; i < s && !dobrze; i++) {
            x = mnoz(x, x, n);
            dobrze = x == n - 1;
        }
        if (!dobrze) return false;
    }
    return true;
}

int main() {
    ull l, r;
    cin >> l >> r;

    const int M = 1000000;
    vector<bool> zlozona(M + 1), skreslona(r - l + 1);
    if (l == 1) skreslona[0] = true;
    for (ull p = 2; p <= M; p++) {
        if (zlozona[p]) continue;
        for (ull j = p * p; j <= M; j += p) zlozona[j] = true;
        for (ull j = max(p * p, (l + p - 1) / p * p); j <= r; j += p) skreslona[j - l] = true;
    }

    string wynik;
    for (ull x = l; x <= r; x++)
        if (!skreslona[x - l] && (x <= (ull)M * M || pierwsza(x))) wynik += to_string(x) + " ";
    cout << wynik << "\n";
    return 0;
}
