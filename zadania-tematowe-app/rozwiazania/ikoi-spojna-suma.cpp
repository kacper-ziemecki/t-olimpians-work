// Drzewo przedział–przedział: w węźle suma, najlepszy prefiks, najlepszy sufiks i najlepszy spójny fragment
// (każdy może być pusty). Ustawienie całego przedziału na v odkładamy w węźle i spychamy w dół, gdy trzeba.
#include <bits/stdc++.h>
using namespace std;

struct Wezel {
    long long suma = 0, pre = 0, suf = 0, naj = 0;
};

Wezel polacz(const Wezel& a, const Wezel& b) {
    return {a.suma + b.suma, max(a.pre, a.suma + b.pre), max(b.suf, b.suma + a.suf), max({a.naj, b.naj, a.suf + b.pre})};
}

const int R = 1 << 18, BRAK = INT_MIN;
Wezel t[2 * R];
int ust[2 * R];                 // odłożone ustawienie albo BRAK

void ustawWezel(int v, int dl, int x) {
    long long s = (long long)x * dl, d = max(s, 0LL);
    t[v] = {s, d, d, d};
    ust[v] = x;
}

void ustaw(int a, int b, int x, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return;
    if (a <= l && r <= b) {
        ustawWezel(v, r - l + 1, x);
        return;
    }
    int s = (l + r) / 2;
    if (ust[v] != BRAK) {
        ustawWezel(2 * v, s - l + 1, ust[v]);
        ustawWezel(2 * v + 1, r - s, ust[v]);
        ust[v] = BRAK;
    }
    ustaw(a, b, x, 2 * v, l, s);
    ustaw(a, b, x, 2 * v + 1, s + 1, r);
    t[v] = polacz(t[2 * v], t[2 * v + 1]);
}

Wezel pytaj(int a, int b, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return {};
    if (a <= l && r <= b) return t[v];
    int s = (l + r) / 2;
    if (ust[v] != BRAK) {
        ustawWezel(2 * v, s - l + 1, ust[v]);
        ustawWezel(2 * v + 1, r - s, ust[v]);
        ust[v] = BRAK;
    }
    return polacz(pytaj(a, b, 2 * v, l, s), pytaj(a, b, 2 * v + 1, s + 1, r));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    fill(ust, ust + 2 * R, BRAK);
    for (int i = 0; i < n; i++) {
        long long x, d;
        cin >> x;
        d = max(x, 0LL);
        t[R + i] = {x, d, d, d};
    }
    for (int v = R - 1; v >= 1; v--) t[v] = polacz(t[2 * v], t[2 * v + 1]);

    while (q--) {
        int typ, a, b;
        cin >> typ >> a >> b;
        if (typ == 1) {
            int v;
            cin >> v;
            ustaw(a - 1, b - 1, v);
        } else {
            cout << pytaj(a - 1, b - 1).naj << "\n";
        }
    }
    return 0;
}
