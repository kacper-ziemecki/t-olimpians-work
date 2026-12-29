// Hasze prefiksów (modulo 2^61 - 1) i wyszukiwanie binarne najdłuższego wspólnego początku obu fragmentów.
#include <bits/stdc++.h>
using namespace std;

typedef unsigned long long ull;
const ull MOD = (1ULL << 61) - 1, B = 911382323177ULL;

ull razy(ull a, ull b) {
    __uint128_t x = (__uint128_t)a * b;
    ull w = (ull)(x & MOD) + (ull)(x >> 61);
    return w >= MOD ? w - MOD : w;
}

vector<ull> potega;

vector<ull> hasze(const string& s) {
    vector<ull> h(s.size() + 1, 0);
    for (size_t i = 0; i < s.size(); i++) h[i + 1] = (razy(h[i], B) + (unsigned char)s[i]) % MOD;
    return h;
}
// hasz fragmentu długości d zaczynającego się na pozycji p (od 0)
ull fragment(const vector<ull>& h, int p, int d) {
    ull w = h[p + d] + MOD - razy(h[p], potega[d]);
    return w >= MOD ? w - MOD : w;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string a, b;
    int q = 0;
    cin >> a >> b >> q;
    potega.assign(max(a.size(), b.size()) + 1, 1);
    for (size_t i = 1; i < potega.size(); i++) potega[i] = razy(potega[i - 1], B);
    vector<ull> ha = hasze(a), hb = hasze(b);

    string wy;
    while (q--) {
        int l1, r1, l2, r2;
        cin >> l1 >> r1 >> l2 >> r2;
        int d1 = r1 - l1 + 1, d2 = r2 - l2 + 1;
        int lo = 0, hi = min(d1, d2);          // długość wspólnego początku
        while (lo < hi) {
            int s = (lo + hi + 1) / 2;
            if (fragment(ha, l1 - 1, s) == fragment(hb, l2 - 1, s)) lo = s;
            else hi = s - 1;
        }
        if (lo == d1 && lo == d2) wy += "Hai\n";
        else wy += to_string(lo) + "\n";
    }
    cout << wy;
    return 0;
}
