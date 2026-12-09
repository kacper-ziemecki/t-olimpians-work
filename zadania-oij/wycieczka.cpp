// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wycieczka (wycieczka) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Trasa przez wszystkie miasta drzewa z powrotem do startu przechodzi każdą drogę dwa razy (2 * suma).
    2. Bez powrotu oszczędzamy drogę z końca do startu, najwięcej przy końcach na średnicy drzewa.
    3. Wynik: 2 * suma wag - średnica (średnica dwoma przejściami: najdalszy od 1, potem najdalszy od niego).
    Złożoność: O(n).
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

int n;
vector<vector<pair<int,int>>> g;

pair<long long,int> najdalszy(int s){ // (odległość, wierzchołek), DFS iteracyjny
    vector<long long> dist(n + 1, -1);
    vector<int> st = {s};
    dist[s] = 0;
    pair<long long,int> best = {0, s};
    while(!st.empty()){
        int v = st.back(); st.pop_back();
        best = max(best, {dist[v], v});
        for(auto [u, w] : g[v]) if(dist[u] < 0){ dist[u] = dist[v] + w; st.pb(u); }
    }
    return best;
}

void solve(){
    cin >> n;
    g.assign(n + 1, {});
    long long suma = 0;
    for(int i = 0; i < n - 1; i++){
        int a, b, d;
        cin >> a >> b >> d;
        g[a].pb({b, d}); g[b].pb({a, d});
        suma += d;
    }
    int u = najdalszy(1).second;
    cout << 2 * suma - najdalszy(u).first << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
