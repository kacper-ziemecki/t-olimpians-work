// Zachłannie odcinamy z obu końców najkrótszy pasujący kawałek. Czy początek i koniec są równe,
// sprawdzają hasze (modulo 2^61 - 1) liczone na bieżąco przy wydłużaniu kawałka.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;
const ull MOD = (1ULL << 61) - 1, B = 911382323177ULL;

ull razy(ull a, ull b) {
    __uint128_t x = (__uint128_t)a * b;
    ull w = (ull)(x & MOD) + (ull)(x >> 61);
    return w >= MOD ? w - MOD : w;
}
ull plusMod(ull a, ull b) {
    ull w = a + b;
    return w >= MOD ? w - MOD : w;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;
    while (t--) {
        string s;
        cin >> s;
        int kawalki = 0;
        size_t l = 0, r = s.size();        // zostało s[l..r)
        ull lewy = 0, prawy = 0, potega = 1;
        while (l < r) {
            size_t a = l, b = r;
            bool para = false;
            lewy = prawy = 0;
            potega = 1;
            while (a + 1 < b) {
                lewy = plusMod(razy(lewy, B), (unsigned char)s[a]);
                a++;
                b--;
                prawy = plusMod(razy(potega, (unsigned char)s[b]), prawy);
                potega = razy(potega, B);
                if (lewy == prawy) {
                    para = true;
                    break;
                }
            }
            if (!para) {
                kawalki++;                 // środek zostaje w jednym kawałku
                break;
            }
            kawalki += 2;
            l = a;
            r = b;
        }
        cout << kawalki << "\n";
    }
    return 0;
}
