// Zasada włączeń i wyłączeń: pociągów używających co najwyżej j ustalonych kolorów jest j^n,
// więc wynik to suma po j z (−1)^(k−j) · C(k, j) · j^n.
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long potega(long long a, long long b) {
    long long r = 1;
    for (; b; b >>= 1, a = a * a % MOD) if (b & 1) r = r * a % MOD;
    return r;
}

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> sil(k + 1, 1), odw(k + 1, 1);
    for (int i = 1; i <= k; i++) sil[i] = sil[i - 1] * i % MOD;
    odw[k] = potega(sil[k], MOD - 2);
    for (int i = k; i > 0; i--) odw[i - 1] = odw[i] * i % MOD;

    long long wynik = 0;
    for (int j = 1; j <= k; j++) {
        long long x = sil[k] * odw[j] % MOD * odw[k - j] % MOD * potega(j, n) % MOD;
        wynik += (k - j) % 2 ? MOD - x : x;
    }
    cout << wynik % MOD << "\n";
}
