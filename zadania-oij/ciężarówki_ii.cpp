// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciężarówki II (cie) - XVI OIJ, III etap

    Obserwacje:
    1. Ciężarówki jeżdżą niezależnie, więc szukamy najtańszego przyporządkowania startów do celów,
       gdzie koszt pary (u, v) to najmniejsze możliwe maksimum wagi na ścieżce u -> v. Jest to waga
       krawędzi, przy której algorytm Kruskala (krawędzie rosnąco) łączy u i v w jedną spójną.
    2. Dolne ograniczenie: dla progu x rozważmy spójne grafu z krawędziami o wagach <= x. Z każdej
       spójnej co najmniej |starty - cele| ciężarówek musi jechać poza nią, czyli kosztem > x.
    3. Zachłanny Kruskal osiąga to ograniczenie dla każdego x naraz: spójna pamięta bilans
       (starty - cele) jeszcze nieprzydzielonych ciężarówek. Gdy łączymy spójne o bilansach
       przeciwnych znaków krawędzią o wadze w, tworzymy min(|a|, |b|) par kosztem w każda,
       a nowy bilans to a + b.
    4. Wynik może sięgać 10^5 * 10^9, więc liczymy go w long long.
    Złożoność: O(M log M).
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

typedef long long ll;

vector<int> par, sz, bal; // DSU: rodzic, rozmiar, bilans (starty - cele) spójnej

int root(int x){
    while(par[x] != x) x = par[x] = par[par[x]];
    return x;
}

void solve(){
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> edges(m); // {waga, u, v}
    for(auto &ed : edges) cin >> ed[1] >> ed[2] >> ed[0];
    int k;
    cin >> k;
    par.resize(n + 1), sz.assign(n + 1, 1), bal.assign(n + 1, 0);
    for(int i = 1; i <= n; i++) par[i] = i;
    for(int i = 0; i < k; i++){ int f; cin >> f; bal[f]++; } // start ciężarówki
    for(int i = 0; i < k; i++){ int t; cin >> t; bal[t]--; } // miejsce docelowe

    sort(edges.begin(), edges.end());
    ll res = 0;
    for(auto &ed : edges){
        int a = root(ed[1]), b = root(ed[2]);
        if(a == b) continue;
        if((ll)bal[a] * bal[b] < 0) res += (ll)min(abs(bal[a]), abs(bal[b])) * ed[0]; // obs. 3
        if(sz[a] > sz[b]) swap(a, b);
        par[a] = b, sz[b] += sz[a], bal[b] += bal[a];
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
