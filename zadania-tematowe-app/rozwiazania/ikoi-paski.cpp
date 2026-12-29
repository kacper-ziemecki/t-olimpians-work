// Pasek dzieli planszę na dwie niezależne części, więc liczymy liczby Grundy'ego:
// g[p] = mex po wszystkich ruchach z g[lewa część] ^ g[prawa część].
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int MAXP = 1000;
    int paski[3];
    for (int &x : paski) cin >> x;

    vector<int> g(MAXP + 1, 0), byla(2048, 0);
    for (int p = 1; p <= MAXP; p++) {
        for (int d : paski)
            for (int lewa = 0; lewa + d <= p; lewa++) byla[g[lewa] ^ g[p - d - lewa]] = p;
        while (byla[g[p]] == p) g[p]++;
    }

    int m;
    cin >> m;
    while (m--) {
        int p;
        cin >> p;
        cout << (g[p] ? 1 : 2) << "\n";
    }
    return 0;
}
