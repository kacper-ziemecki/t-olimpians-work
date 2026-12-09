// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Złote jabłko (jablko) - X OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Dla każdego poddrzewa potrzebujemy liczności kolorów i sumy ich kwadratów S.
       Gdy licznik koloru rośnie z k do k + c, S zmienia się o (k + c)^2 - k^2.
    2. Łączymy mapy liczników metodą "mniejsze do większego": wierzchołek przejmuje największą mapę
       dziecka, a pozostałe do niej dosypuje. Każdy element jest przenoszony O(log n) razy.
    3. DFS iteracyjny (drzewo może być ścieżką długości 10^5).
    Złożoność: O(n log^2 n).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    int n;
    cin >> n;
    vector<int> kol(n + 1);
    for(int i = 1; i <= n; i++) cin >> kol[i];
    vector<vector<int>> g(n + 1);
    for(int i = 0; i < n - 1; i++){
        int a, b;
        cin >> a >> b;
        g[a].pb(b); g[b].pb(a);
    }
    // kolejność DFS od korzenia 1
    vector<int> order, par(n + 1, 0), st = {1};
    par[1] = -1;
    while(!st.empty()){
        int v = st.back(); st.pop_back();
        order.pb(v);
        for(int u : g[v]) if(u != par[v]){ par[u] = v; st.pb(u); }
    }
    vector<map<int,int>> M(n + 1);
    vector<long long> S(n + 1, 0), wynik(n + 1);
    vector<int> kto(n + 1); // kto[v] = indeks mapy należącej do poddrzewa v
    iota(kto.begin(), kto.end(), 0);
    for(int i = n - 1; i >= 0; i--){
        int v = order[i];
        for(int u : g[v]){
            if(u == par[v]) continue;
            if(M[kto[u]].size() > M[kto[v]].size()) swap(kto[u], kto[v]);
            int duza = kto[v], mala = kto[u];
            for(auto [c, ile] : M[mala]){
                long long k = M[duza][c];
                S[duza] += (k + ile) * (k + ile) - k * k;
                M[duza][c] += ile;
            }
            M[mala].clear();
        }
        int d = kto[v];
        long long k = M[d][kol[v]]++;
        S[d] += 2 * k + 1;
        wynik[v] = S[d];
    }
    for(int v = 1; v <= n; v++) cout << wynik[v] << (v < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
