// NWW(1..n) różni się od NWW(1..n-1) tylko wtedy, gdy n jest potęgą liczby pierwszej.
// Liczymy więc potęgi liczb pierwszych w (L, R]: liczby pierwsze sitem na przedziale, wyższe potęgi osobno.
#include <bits/stdc++.h>
using namespace std;

typedef long long ll;

int main() {
    ll l, r;
    cin >> l >> r;

    const int M = 10000000;                // pierwiastek z 10^14
    vector<bool> zlozona(M + 1), skreslona(r - l + 1);
    int wynik = 1;                         // wartość A_L
    for (ll p = 2; p <= M && p * p <= r; p++) {
        if (zlozona[p]) continue;
        for (ll j = p * p; j <= M; j += p) zlozona[j] = true;
        for (ll j = max(p * p, (l + p) / p * p); j <= r; j += p) skreslona[j - l] = true;
        for (ll q = p * p;; q *= p) {      // potęgi p^2, p^3, ...
            if (q > l) wynik++;
            if (q > r / p) break;
        }
    }
    for (ll x = max(l + 1, 2LL); x <= r; x++) if (!skreslona[x - l]) wynik++;

    cout << wynik << "\n";
    return 0;
}
