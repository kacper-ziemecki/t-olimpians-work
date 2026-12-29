// Zgłoszenie (p, k, l) zajmuje odcinki p, p+1, ..., k-1. Przyjmujemy je, gdy największa liczba zajętych miejsc
// na tych odcinkach plus l nie przekracza m. Drzewo przedziałowe: dodawanie i maksimum na przedziale.
#include <bits/stdc++.h>
using namespace std;

const int R = 1 << 16;
int najw[2 * R], dod[2 * R];    // najw[v] — maksimum w węźle razem z dod[v], dod[v] — dodane do całego węzła

int maks(int a, int b, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return 0;
    if (a <= l && r <= b) return najw[v];
    int s = (l + r) / 2;
    return max(maks(a, b, 2 * v, l, s), maks(a, b, 2 * v + 1, s + 1, r)) + dod[v];
}

void dodaj(int a, int b, int x, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return;
    if (a <= l && r <= b) {
        najw[v] += x;
        dod[v] += x;
        return;
    }
    int s = (l + r) / 2;
    dodaj(a, b, x, 2 * v, l, s);
    dodaj(a, b, x, 2 * v + 1, s + 1, r);
    najw[v] = max(najw[2 * v], najw[2 * v + 1]) + dod[v];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, z;
    cin >> n >> m >> z;
    while (z--) {
        int p, k, l;
        cin >> p >> k >> l;
        if (maks(p, k - 1) + l <= m) {
            dodaj(p, k - 1, l);
            cout << "T\n";
        } else {
            cout << "N\n";
        }
    }
    return 0;
}
