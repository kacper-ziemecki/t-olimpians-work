// t[s] = liczba różnych pęków z s przedłużaczy, f[j][s] = liczba zestawów j pęków o łącznym rozmiarze s.
// Pęk rozmiaru s to przedłużacz i zestaw co najwyżej k pęków rozmiaru s − 1. Rozmiary dokładamy po kolei:
// zestaw c pęków tego samego rozmiaru i (z powtórzeniami) można wybrać na C(t[i] + c − 1, c) sposobów.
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
    vector<long long> odw(k + 1);
    for (int i = 1; i <= k; i++) odw[i] = potega(i, MOD - 2);

    vector<vector<long long>> f(k + 1, vector<long long>(n + 1, 0));
    f[0][0] = 1;
    long long wynik = 0;
    for (int i = 1; i <= n; i++) {
        long long t = 0;
        for (int j = 0; j <= k; j++) t += f[j][i - 1];
        t %= MOD;
        wynik += t;

        vector<long long> wybor(k + 1, 1);          // wybor[c] = C(t + c − 1, c)
        for (int c = 1; c <= k; c++) wybor[c] = wybor[c - 1] * ((t + c - 1) % MOD) % MOD * odw[c] % MOD;
        for (int j = k; j >= 1; j--)
            for (int s = n; s >= i; s--) {
                long long x = f[j][s];
                for (int c = 1; c <= j && c * i <= s; c++) x += f[j - c][s - c * i] * wybor[c] % MOD;
                f[j][s] = x % MOD;
            }
    }
    cout << wynik % MOD << "\n";
}
