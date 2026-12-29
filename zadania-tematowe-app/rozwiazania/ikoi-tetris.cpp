// Drzewo przedziałowe po polach półki: maksimum na przedziale i ustawienie przedziału na nową, większą wartość.
// Skoro nowa wysokość jest większa od wszystkich w przedziale, odłożonych ustawień nie trzeba spychać w dół.
#include <bits/stdc++.h>
using namespace std;

const int R = 1 << 20;
int najw[2 * R], ust[2 * R];    // najw[v] — najwyższe miejsce w węźle, ust[v] — cały węzeł ma co najmniej tyle

int maks(int a, int b, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return 0;
    if (a <= l && r <= b) return najw[v];
    int s = (l + r) / 2;
    return max(ust[v], max(maks(a, b, 2 * v, l, s), maks(a, b, 2 * v + 1, s + 1, r)));
}

void ustaw(int a, int b, int x, int v = 1, int l = 0, int r = R - 1) {
    if (b < l || r < a) return;
    najw[v] = max(najw[v], x);
    if (a <= l && r <= b) {
        ust[v] = x;
        return;
    }
    int s = (l + r) / 2;
    ustaw(a, b, x, 2 * v, l, s);
    ustaw(a, b, x, 2 * v + 1, s + 1, r);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int d, n;
    cin >> d >> n;
    while (n--) {
        int l, x;
        cin >> l >> x;                       // klocek zajmuje pola x, x+1, ..., x+l-1
        ustaw(x, x + l - 1, maks(x, x + l - 1) + 1);
    }
    cout << najw[1] << "\n";
    return 0;
}
