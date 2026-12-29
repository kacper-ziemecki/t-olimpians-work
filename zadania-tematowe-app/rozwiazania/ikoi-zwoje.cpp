// Drzewo przedziałowe: w węźle suma fragmentu i jego najmniejsza suma prefiksowa.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    string s;
    cin >> n >> q >> s;

    int R = 1;
    while (R < n) R *= 2;
    vector<int> suma(2 * R, 0), mini(2 * R, 0);

    auto lisc = [&](int i) {
        suma[R + i] = (s[i] == '(' ? 1 : -1);
        mini[R + i] = min(0, suma[R + i]);
    };
    auto polacz = [&](int w) {
        suma[w] = suma[2 * w] + suma[2 * w + 1];
        mini[w] = min(mini[2 * w], suma[2 * w] + mini[2 * w + 1]);
    };

    for (int i = 0; i < n; i++) lisc(i);
    for (int w = R - 1; w >= 1; w--) polacz(w);

    while (q--) {
        int i;
        cin >> i;
        i--;
        s[i] = (s[i] == '(' ? ')' : '(');
        lisc(i);
        for (int w = (R + i) / 2; w >= 1; w /= 2) polacz(w);
        cout << (suma[1] == 0 && mini[1] == 0 ? "TAK\n" : "NIE\n");
    }
    return 0;
}
