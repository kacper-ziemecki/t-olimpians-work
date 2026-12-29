// Drzewo przedziałowe: węzeł pamięta, ile „(” i ile „)” zostaje w jego fragmencie bez pary.
// Przy łączeniu wolne „(” z lewej łączą się w pary z wolnymi „)” z prawej.
#include <bits/stdc++.h>
using namespace std;

struct Wezel {
    int otw = 0, zam = 0;      // nawiasy bez pary
};

Wezel polacz(const Wezel& a, const Wezel& b) {
    int pary = min(a.otw, b.zam);
    return {a.otw + b.otw - pary, a.zam + b.zam - pary};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    int m;
    cin >> s >> m;
    int n = s.size(), R = 1;
    while (R < n) R *= 2;

    vector<Wezel> t(2 * R);
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') t[R + i].otw = 1;
        else t[R + i].zam = 1;
    }
    for (int v = R - 1; v >= 1; v--) t[v] = polacz(t[2 * v], t[2 * v + 1]);

    while (m--) {
        int l, r;
        cin >> l >> r;
        Wezel lewy, prawy;     // kolejność łączenia ma znaczenie, więc osobno lewa i prawa strona
        for (int a = R + l - 1, b = R + r; a < b; a /= 2, b /= 2) {
            if (a & 1) lewy = polacz(lewy, t[a++]);
            if (b & 1) prawy = polacz(t[--b], prawy);
        }
        Wezel w = polacz(lewy, prawy);
        cout << (r - l + 1) - w.otw - w.zam << "\n";
    }
    return 0;
}
