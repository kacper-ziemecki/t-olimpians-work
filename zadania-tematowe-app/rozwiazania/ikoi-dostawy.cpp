// BFS daje odległość każdego fortu od zamku. Gońców wysyłamy od najdalszego fortu, więc wynik to
// max(d_i + i - 1) dla odległości malejąco; tę wartość trzyma drzewo przedziałowe po odległościach.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<string> p(n);
    for (auto& w : p) cin >> w;

    vector<int> d(n * n, -1), kolejka = {0};
    d[0] = 0;
    const int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    for (size_t i = 0; i < kolejka.size(); i++) {
        int x = kolejka[i] / n, y = kolejka[i] % n;
        for (int k = 0; k < 4; k++) {
            int a = x + dx[k], b = y + dy[k];
            if (a < 0 || b < 0 || a >= n || b >= n || p[a][b] == '#' || d[a * n + b] != -1) continue;
            d[a * n + b] = d[x * n + y] + 1;
            kolejka.push_back(a * n + b);
        }
    }

    // ile[v]  — liczba fortów w odległościach z węzła v
    // tury[v] — ile tur trzeba, gdyby były tylko te forty (0, gdy ich nie ma)
    int R = 1;
    while (R < n * n) R *= 2;
    vector<int> ile(2 * R, 0), tury(2 * R, 0);
    auto lisc = [&](int o) { tury[R + o] = ile[R + o] ? o + ile[R + o] - 1 : 0; };
    auto polacz = [&](int v) {
        int l = 2 * v, r = 2 * v + 1;
        ile[v] = ile[l] + ile[r];
        tury[v] = max(tury[r], ile[l] ? tury[l] + ile[r] : 0);
    };

    vector<char> fort(n * n, 0);
    for (int i = 0; i < n * n; i++)
        if (p[i / n][i % n] == 'F') fort[i] = 1, ile[R + d[i]]++;
    for (int o = 0; o < n * n; o++) lisc(o);
    for (int v = R - 1; v >= 1; v--) polacz(v);

    cout << tury[1] << "\n";
    while (q--) {
        int x, y;
        cin >> x >> y;
        int i = (x - 1) * n + (y - 1), o = d[i];
        fort[i] ^= 1;
        ile[R + o] += fort[i] ? 1 : -1;
        lisc(o);
        for (int v = (R + o) / 2; v >= 1; v /= 2) polacz(v);
        cout << tury[1] << "\n";
    }
    return 0;
}
