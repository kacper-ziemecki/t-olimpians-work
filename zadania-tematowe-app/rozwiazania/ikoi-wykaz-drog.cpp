// Ustawiamy silnie spójne składowe w porządku topologicznym. Najpierw łączymy każdą nieporównywalną parę składowych
// (w takiej kolejności, że nowa droga tworzy tylko jedno nowe połączenie), potem scalamy je drogami wstecz.
#include <bits/stdc++.h>
using namespace std;

const int N = 1500;
bitset<N> r[N];                   // r[a][b] - da się przejechać z a do b

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    for (int i = 0; i < n; i++) r[i][i] = 1;
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        r[a - 1][b - 1] = 1;
    }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            if (r[i][k]) r[i] |= r[k];

    // z każdej składowej bierzemy miasto o najmniejszym numerze
    vector<int> s;
    for (int i = 0; i < n; i++) {
        bool pierwsze = true;
        for (int j = 0; j < i; j++) if (r[i][j] && r[j][i]) pierwsze = false;
        if (pierwsze) s.push_back(i);
    }
    // porządek topologiczny: wcześniejsza składowa dojeżdża do większej liczby miast
    vector<int> zasieg(n);
    for (int i = 0; i < n; i++) zasieg[i] = r[i].count();
    sort(s.begin(), s.end(), [&](int a, int b) { return zasieg[a] > zasieg[b]; });

    int c = s.size();
    vector<pair<int, int>> wynik;
    for (int i = 0; i < c; i++)
        for (int j = c - 1; j > i; j--)
            if (!r[s[i]][s[j]]) wynik.push_back({s[i], s[j]});
    for (int i = 1; i < c; i++) wynik.push_back({s[i], s[i - 1]});

    cout << wynik.size() << "\n";
    for (auto [a, b] : wynik) cout << a + 1 << " " << b + 1 << "\n";
    return 0;
}
