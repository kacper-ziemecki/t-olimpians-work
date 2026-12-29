// Drzewo przedział–przedział: suma w węźle i odłożone dodawanie, które nie schodzi w dół —
// przy pytaniu dolicza się je do każdej mijanej części przedziału.
#include <bits/stdc++.h>
using namespace std;

const int R = 1 << 20;
long long suma[2 * R], dod[2 * R];    // dod[v] — dodane do każdego elementu węzła v, już wliczone w suma[v]

void dodaj(int a, int b, long long x, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return;
    suma[v] += x * (min(b, r) - max(a, l) + 1);
    if (a <= l && r <= b) {
        dod[v] += x;
        return;
    }
    int s = (l + r) / 2;
    dodaj(a, b, x, 2 * v, l, s);
    dodaj(a, b, x, 2 * v + 1, s + 1, r);
}

long long pytaj(int a, int b, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return 0;
    if (a <= l && r <= b) return suma[v];
    int s = (l + r) / 2;
    return pytaj(a, b, 2 * v, l, s) + pytaj(a, b, 2 * v + 1, s + 1, r) + dod[v] * (min(b, r) - max(a, l) + 1);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    for (int i = 0; i < n; i++) cin >> suma[R + i];
    for (int v = R - 1; v >= 1; v--) suma[v] = suma[2 * v] + suma[2 * v + 1];

    while (m--) {
        int typ, l, r;
        cin >> typ >> l >> r;
        if (l > r) swap(l, r);
        if (typ == 1) {
            cout << pytaj(l - 1, r - 1) << "\n";
        } else {
            int a;
            cin >> a;
            dodaj(l - 1, r - 1, a);
        }
    }
    return 0;
}
