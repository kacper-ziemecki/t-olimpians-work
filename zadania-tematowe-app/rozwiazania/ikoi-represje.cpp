// Krawędź leży na ścieżkach między x wierzchołkami koloru po jednej stronie i (wszystkie − x) po drugiej.
// Drzewo zwijamy od liści (xr[v] = xor sąsiadów), więc nie trzeba ani list sąsiedztwa, ani rekurencji.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<array<int, 3>> ile(n + 1, {0, 0, 0});   // ile[v][k] = wierzchołki koloru k zwinięte do v
    long long razem[3] = {0, 0, 0}, wynik[3] = {0, 0, 0};
    for (int v = 1; v <= n; v++) {
        int k;
        cin >> k;
        ile[v][k - 1] = 1;
        razem[k - 1]++;
    }
    vector<int> st(n + 1, 0), xr(n + 1, 0);
    for (int i = 1; i < n; i++) {
        int a, b;
        cin >> a >> b;
        st[a]++, st[b]++;
        xr[a] ^= b, xr[b] ^= a;
    }

    for (int s = 1; s <= n; s++) {
        int v = s;
        while (st[v] == 1) {
            int p = xr[v];
            for (int k = 0; k < 3; k++) {
                wynik[k] += ile[v][k] * (razem[k] - ile[v][k]);
                ile[p][k] += ile[v][k];
            }
            st[v] = 0, st[p]--;
            xr[p] ^= v;
            v = p;
        }
    }
    for (long long w : wynik) cout << w << "\n";
}
