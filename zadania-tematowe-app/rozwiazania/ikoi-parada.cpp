// Trasa złożona z wierzchołków v ma sumę (stopień(v) − 2) + 2 bramek, więc szukamy w drzewie najcięższej ścieżki.
// Drzewo zwijamy od liści: xr[v] to xor sąsiadów, więc dla liścia jest to po prostu numer jego jedynego sąsiada.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> st(n + 1, 0), xr(n + 1, 0), waga(n + 1), ramie(n + 1, 0);
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        st[a]++, st[b]++;
        xr[a] ^= b, xr[b] ^= a;
    }
    for (int v = 1; v <= n; v++) waga[v] = st[v] - 2;

    // ramie[v] = najcięższa ścieżka schodząca z v do już zwiniętych sąsiadów (bez wagi v)
    int wynik = 0;
    for (int s = 1; s <= n; s++) {
        int v = s;
        while (st[v] == 1) {                       // v jest liściem: zwijamy je do sąsiada p
            int p = xr[v], d = waga[v] + ramie[v];
            wynik = max(wynik, d + waga[p] + ramie[p] + 2);
            ramie[p] = max(ramie[p], d);
            st[v] = 0, st[p]--;
            xr[p] ^= v;
            v = p;
        }
    }
    cout << wynik << "\n";
}
