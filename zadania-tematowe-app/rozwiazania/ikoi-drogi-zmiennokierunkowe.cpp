// Ściskamy silnie spójne składowe i usuwamy po kolei źródła: gdy usuwana składowa jest jedynym źródłem, dochodzi do całej reszty.
// To samo robimy na grafie odwróconym; skrzyżowanie jest dobre, gdy oba wyniki razem dają wszystkie skrzyżowania.
#include <bits/stdc++.h>
using namespace std;

const int N = 500005;
int n, m, pocz[N], sasiad[2 * N];               // sąsiedzi v: sasiad[pocz[v]] ... sasiad[pocz[v + 1] - 1]
int num[N], low[N], it[N], ojciec[N], skl[N], rozmiar[N], ile;
int wynik[N];                                   // z iloma skrzyżowaniami składowa jest połączona

void zbuduj(int k, const vector<pair<int, int>>& e) {
    fill(pocz, pocz + k + 1, 0);
    for (auto [a, b] : e) pocz[a]++;
    for (int i = 0; i < k; i++) pocz[i + 1] += pocz[i];
    for (auto [a, b] : e) sasiad[--pocz[a]] = b;
}

// algorytm Tarjana bez rekurencji
void skladowe() {
    vector<int> stos;
    int t = 0;
    for (int v = 0; v < n; v++) it[v] = pocz[v], skl[v] = -1;
    for (int r = 0; r < n; r++) {
        if (num[r]) continue;
        ojciec[r] = -1;
        num[r] = low[r] = ++t;
        stos.push_back(r);
        for (int v = r; v != -1;) {
            if (it[v] < pocz[v + 1]) {
                int u = sasiad[it[v]++];
                if (!num[u]) {
                    num[u] = low[u] = ++t;
                    ojciec[u] = v;
                    stos.push_back(u);
                    v = u;
                } else if (skl[u] < 0) low[v] = min(low[v], num[u]);
                continue;
            }
            if (low[v] == num[v]) {
                while (skl[v] < 0) skl[stos.back()] = ile, rozmiar[ile]++, stos.pop_back();
                ile++;
            }
            if (ojciec[v] != -1) low[ojciec[v]] = min(low[ojciec[v]], low[v]);
            v = ojciec[v];
        }
    }
}

// dodaje do wynik[c] liczbę skrzyżowań osiągalnych ze składowej c (albo bardzo mało, gdy nie jest jedynym źródłem)
void policz(const vector<pair<int, int>>& e) {
    zbuduj(ile, e);
    vector<int> wej(ile, 0), kolejka;
    for (auto [a, b] : e) wej[b]++;
    for (int c = 0; c < ile; c++) if (!wej[c]) kolejka.push_back(c);
    int zostalo = n;
    for (size_t i = 0; i < kolejka.size(); i++) {
        int c = kolejka[i];
        zostalo -= rozmiar[c];
        wynik[c] += i + 1 == kolejka.size() ? zostalo : -2 * n;
        for (int k = pocz[c]; k < pocz[c + 1]; k++)
            if (--wej[sasiad[k]] == 0) kolejka.push_back(sasiad[k]);
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n >> m;
    vector<pair<int, int>> e(m), f;
    for (auto& [a, b] : e) cin >> a >> b, a--, b--;
    zbuduj(n, e);
    skladowe();
    for (auto [a, b] : e) if (skl[a] != skl[b]) f.push_back({skl[a], skl[b]});
    policz(f);
    for (auto& [a, b] : f) swap(a, b);
    policz(f);

    vector<int> dobre;
    for (int v = 0; v < n; v++)
        if (wynik[skl[v]] + rozmiar[skl[v]] == n) dobre.push_back(v + 1);
    cout << dobre.size() << "\n";
    for (int v : dobre) cout << v << " ";
    cout << "\n";
    return 0;
}
