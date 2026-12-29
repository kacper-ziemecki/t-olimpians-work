// Dla każdego i pamiętamy 1, gdy wieże i, i+1, i+2 tworzą schodek; drzewo Fenwicka sumuje te jedynki.
// Przebudowa jednej wieży zmienia najwyżej trzy z nich, a w [l, r] mieszczą się schodki o początkach od l do r-2.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<int> h(n + 1), jest(n + 1, 0), drzewo(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> h[i];

    auto dodaj = [&](int i, int x) {
        for (; i <= n; i += i & -i) drzewo[i] += x;
    };
    auto suma = [&](int i) {
        int s = 0;
        for (; i > 0; i -= i & -i) s += drzewo[i];
        return s;
    };
    auto odswiez = [&](int i) {
        if (i < 1 || i + 2 > n) return;
        int teraz = h[i + 1] < h[i] && h[i] < h[i + 2];
        if (teraz != jest[i]) dodaj(i, teraz - jest[i]);
        jest[i] = teraz;
    };

    for (int i = 1; i <= n; i++) odswiez(i);

    while (q--) {
        int typ, a, b;
        cin >> typ >> a >> b;
        if (typ == 1) {
            h[a] = b;
            for (int i = a - 2; i <= a; i++) odswiez(i);
        } else {
            cout << (b - a < 2 ? 0 : suma(b - 2) - suma(a - 1)) << "\n";
        }
    }
    return 0;
}
