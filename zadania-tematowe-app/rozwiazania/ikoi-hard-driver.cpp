// Liść zawsze opłaca się wziąć, a jego sąsiada odrzucić. Zwijamy drzewo od liści:
// wierzchołek bierzemy, gdy żaden z wcześniej zwiniętych sąsiadów nie został wzięty.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> st(n + 1, 0), xr(n + 1, 0);        // stopień i xor numerów sąsiadów
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        st[a]++, st[b]++;
        xr[a] ^= b, xr[b] ^= a;
    }

    vector<char> odrzucony(n + 1, 0), zwiniety(n + 1, 0);
    int wynik = 0;
    for (int s = 1; s <= n; s++) {
        int v = s;
        while (st[v] == 1) {
            int p = xr[v];
            if (!odrzucony[v]) wynik++, odrzucony[p] = 1;
            zwiniety[v] = 1;
            st[v] = 0, st[p]--;
            xr[p] ^= v;
            v = p;
        }
    }
    for (int v = 1; v <= n; v++) if (!zwiniety[v] && !odrzucony[v]) wynik++;   // ostatni wierzchołek
    cout << wynik << "\n";
}
