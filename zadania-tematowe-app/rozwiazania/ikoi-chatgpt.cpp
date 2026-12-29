// Hasz każdego fragmentu długości K liczymy przesuwanym oknem, a potem sortujemy i zliczamy różne wartości.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;
const ull MOD = (1ULL << 61) - 1, B = 911382323177ULL;

ull razy(ull a, ull b) {
    __uint128_t x = (__uint128_t)a * b;
    ull w = (ull)(x & MOD) + (ull)(x >> 61);
    return w >= MOD ? w - MOD : w;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    int k;
    cin >> s >> k;
    int n = s.size();

    ull potega = 1;                        // B^k
    for (int i = 0; i < k; i++) potega = razy(potega, B);

    vector<ull> okna;
    ull h = 0;
    for (int i = 0; i < n; i++) {
        h = (razy(h, B) + (unsigned char)s[i]) % MOD;
        if (i >= k) h = (h + MOD - razy(potega, (unsigned char)s[i - k])) % MOD;
        if (i >= k - 1) okna.push_back(h);
    }
    sort(okna.begin(), okna.end());
    cout << unique(okna.begin(), okna.end()) - okna.begin() << "\n";
    return 0;
}
