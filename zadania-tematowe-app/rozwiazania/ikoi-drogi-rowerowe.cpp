// Między różnymi silnie spójnymi składowymi jest co najwyżej jedna droga, więc nic nie policzymy dwa razy:
// wynik składowej to jej rozmiar plus suma wyników składowych, do których prowadzą z niej krawędzie.
#include <bits/stdc++.h>
using namespace std;

const int N = 50005;
vector<int> g[N], stos;
int num[N], low[N], skl[N], licznik, ile;   // skl[v] = numer składowej, 0 - jeszcze nieznana
int wynik[N];                               // wynik[c] - ile wierzchołków osiąga składowa c (razem z nią samą)

// algorytm Tarjana: składowa jest gotowa dopiero po wszystkich, do których z niej dochodzimy
void dfs(int v) {
    num[v] = low[v] = ++licznik;
    stos.push_back(v);
    for (int u : g[v]) {
        if (!num[u]) {
            dfs(u);
            low[v] = min(low[v], low[u]);
        } else if (!skl[u]) low[v] = min(low[v], num[u]);
    }
    if (low[v] != num[v]) return;

    // wierzchołki nowej składowej leżą na szczycie stosu, od v w górę
    ile++;
    vector<int> nowe;
    while (!skl[v]) {
        nowe.push_back(stos.back());
        skl[stos.back()] = ile;
        stos.pop_back();
    }
    wynik[ile] = nowe.size();
    for (int w : nowe)
        for (int u : g[w]) if (skl[u] != ile) wynik[ile] += wynik[skl[u]];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    for (int i = 0; i < m; i++) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
    }

    for (int v = 1; v <= n; v++) if (!num[v]) dfs(v);
    for (int v = 1; v <= n; v++) cout << wynik[skl[v]] - 1 << "\n";
    return 0;
}
