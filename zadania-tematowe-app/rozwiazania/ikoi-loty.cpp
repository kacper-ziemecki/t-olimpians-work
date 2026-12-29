// Silnie spójne składowe → graf bez cykli. Dobieramy pary (źródło, osiągalne z niego ujście),
// łączymy je w jeden cykl, a pozostałe źródła i ujścia doczepiamy do niego.
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n + 1), rev(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        rev[b].push_back(a);
    }

    // Kosaraju bez rekurencji
    vector<int> kolejnosc, it(n + 1, 0), skl(n + 1, -1);
    vector<char> byl(n + 1, 0);
    for (int s = 1; s <= n; s++) {
        if (byl[s]) continue;
        vector<int> st = {s};
        byl[s] = 1;
        while (!st.empty()) {
            int v = st.back();
            if (it[v] < (int)g[v].size()) {
                int u = g[v][it[v]++];
                if (!byl[u]) byl[u] = 1, st.push_back(u);
            } else {
                kolejnosc.push_back(v);
                st.pop_back();
            }
        }
    }
    int k = 0;
    vector<int> rep;                       // przedstawiciel składowej
    for (int i = n - 1; i >= 0; i--) {
        int s = kolejnosc[i];
        if (skl[s] != -1) continue;
        rep.push_back(s);
        vector<int> st = {s};
        skl[s] = k;
        while (!st.empty()) {
            int v = st.back();
            st.pop_back();
            for (int u : rev[v]) if (skl[u] == -1) skl[u] = k, st.push_back(u);
        }
        k++;
    }
    if (k == 1) {
        cout << 0 << "\n";
        return 0;
    }

    vector<vector<int>> d(k);
    vector<int> wej(k, 0);
    for (int v = 1; v <= n; v++)
        for (int u : g[v])
            if (skl[v] != skl[u]) d[skl[v]].push_back(skl[u]), wej[skl[u]]++;

    // z każdego źródła szukamy jednego nieodwiedzonego ujścia
    vector<char> odw(k, 0), uzyte(k, 0);
    vector<int> jt(k, 0);
    vector<pair<int, int>> pary;
    vector<int> zrodla, ujscia;
    for (int s = 0; s < k; s++) {
        if (wej[s]) continue;
        vector<int> st = {s};
        odw[s] = 1;
        int koniec = -1;
        while (!st.empty() && koniec == -1) {
            int v = st.back();
            if (d[v].empty()) { koniec = v; break; }
            if (jt[v] < (int)d[v].size()) {
                int u = d[v][jt[v]++];
                if (!odw[u]) odw[u] = 1, st.push_back(u);
            } else st.pop_back();
        }
        if (koniec != -1) pary.push_back({s, koniec}), uzyte[koniec] = 1;
        else zrodla.push_back(s);
    }
    for (int v = 0; v < k; v++) if (d[v].empty() && !uzyte[v]) ujscia.push_back(v);

    vector<pair<int, int>> wynik;
    int p = pary.size();
    for (int i = 0; i + 1 < p; i++) wynik.push_back({pary[i].second, pary[i + 1].first});
    int ostatnie = pary[p - 1].second, pierwsze = pary[0].first;
    // pozostałe: ujście → źródło; nadmiarowe doczepiamy do cyklu
    size_t w = min(zrodla.size(), ujscia.size());
    for (size_t i = 0; i < w; i++) wynik.push_back({ujscia[i], zrodla[i]});
    for (size_t i = w; i < zrodla.size(); i++) wynik.push_back({ostatnie, zrodla[i]});
    for (size_t i = w; i < ujscia.size(); i++) wynik.push_back({ujscia[i], pierwsze});
    wynik.push_back({ostatnie, pierwsze});

    cout << wynik.size() << "\n";
    for (auto [a, b] : wynik) cout << rep[a] << " " << rep[b] << "\n";
    return 0;
}
