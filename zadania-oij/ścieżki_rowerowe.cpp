// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ścieżki rowerowe (sciezki) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Ścieżki tylko przybywają, a na końcu tworzą drzewo. Składowe w każdej chwili to
       poddrzewa końcowego drzewa, więc odległości w składowej = odległości w końcowym
       drzewie (LCA, binary lifting).
    2. Najdalszy wierzchołek od A w drzewie to jeden z końców średnicy: odpowiedź to
       max(dist(A, u), dist(A, v)).
    3. Średnice trzymamy w DSU. Po połączeniu dwóch drzew krawędzią nowa średnica ma końce
       wśród czterech starych końców - sprawdzamy stare średnice i 4 pary "na krzyż".
    Złożoność: O((N + M) log N).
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

const int LOG = 18;
int n;
vector<int> dep, par, e1, e2, dl;
vector<array<int, LOG>> up;

int lca(int a, int b){
    if(dep[a] < dep[b]) swap(a, b);
    int d = dep[a] - dep[b];
    for(int k = 0; d; k++, d >>= 1) if(d & 1) a = up[a][k];
    if(a == b) return a;
    for(int k = LOG - 1; k >= 0; k--)
        if(up[a][k] != up[b][k]){ a = up[a][k]; b = up[b][k]; }
    return up[a][0];
}
int dist(int a, int b){ return dep[a] + dep[b] - 2 * dep[lca(a, b)]; }
int find(int v){
    while(par[v] != v){ par[v] = par[par[v]]; v = par[v]; }
    return v;
}

void solve(){
    int m;
    cin >> n >> m;
    vector<array<int,3>> ev(m); // (typ, A, B), typ 0 = Z, 1 = W
    vector<vector<int>> adj(n + 1);
    for(auto &e : ev){
        char t;
        cin >> t;
        if(t == 'Z'){
            e[0] = 0;
            cin >> e[1] >> e[2];
            adj[e[1]].pb(e[2]);
            adj[e[2]].pb(e[1]);
        }
        else { e[0] = 1; cin >> e[1]; }
    }
    // końcowe drzewo: głębokości i przodkowie (BFS bez rekurencji)
    dep.assign(n + 1, 0);
    up.assign(n + 1, {});
    vector<char> vis(n + 1, 0);
    for(int r = 1; r <= n; r++){
        if(vis[r]) continue;
        vis[r] = 1;
        up[r][0] = r;
        vector<int> q = {r};
        for(size_t h = 0; h < q.size(); h++){
            int u = q[h];
            for(int v : adj[u]) if(!vis[v]){
                vis[v] = 1; dep[v] = dep[u] + 1; up[v][0] = u; q.pb(v);
            }
        }
    }
    for(int k = 1; k < LOG; k++)
        for(int v = 1; v <= n; v++) up[v][k] = up[up[v][k - 1]][k - 1];
    par.resize(n + 1); e1.resize(n + 1); e2.resize(n + 1); dl.assign(n + 1, 0);
    for(int v = 0; v <= n; v++) par[v] = e1[v] = e2[v] = v;
    for(auto &e : ev){
        if(e[0] == 0){
            int a = find(e[1]), b = find(e[2]);
            int kon[4] = {e1[a], e2[a], e1[b], e2[b]};
            int bd = dl[a], bu = e1[a], bv = e2[a];
            if(dl[b] > bd){ bd = dl[b]; bu = e1[b]; bv = e2[b]; }
            for(int i = 0; i < 2; i++)
                for(int j = 2; j < 4; j++){
                    int d = dist(kon[i], kon[j]);
                    if(d > bd){ bd = d; bu = kon[i]; bv = kon[j]; }
                }
            par[b] = a; e1[a] = bu; e2[a] = bv; dl[a] = bd;
        }
        else {
            int r = find(e[1]);
            cout << max(dist(e[1], e1[r]), dist(e[1], e2[r])) << endl;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
