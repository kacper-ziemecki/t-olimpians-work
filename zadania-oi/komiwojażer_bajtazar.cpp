// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Siec drog to drzewo, wiec odleglosc a i b to gl[a] + gl[b] - 2 * gl[lca(a, b)].
// 2. LCA liczymy skokami o potegi dwojki: O(log n) na zapytanie.
// 3. Wynik to suma odleglosci miedzy kolejnymi miastami trasy, zaczynajac od miasta 1.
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

const int N = 30005, LG = 15;
vector<int> g[N];
int up[LG][N], gl[N]; // up[j][v] - przodek v o 2^j wyzej

int lca(int a, int b){
    if(gl[a] < gl[b]) swap(a, b);
    for(int j = LG - 1; j >= 0; j--) if(gl[a] - gl[b] >= (1 << j)) a = up[j][a];
    if(a == b) return a;
    for(int j = LG - 1; j >= 0; j--) if(up[j][a] != up[j][b]){
        a = up[j][a];
        b = up[j][b];
    }
    return up[0][a];
}

void solve(){
    int n, m;
    cin >> n;
    for(int i = 1; i < n; i++){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
    }
    // BFS od stolicy
    vector<int> q = {1};
    up[0][1] = 1;
    for(int i = 0; i < (int)q.size(); i++){
        int v = q[i];
        for(int j = 1; j < LG; j++) up[j][v] = up[j - 1][up[j - 1][v]];
        for(int u : g[v]) if(u != up[0][v]){
            up[0][u] = v;
            gl[u] = gl[v] + 1;
            q.pb(u);
        }
    }
    cin >> m;
    int gdzie = 1;
    long long wynik = 0;
    while(m--){
        int x;
        cin >> x;
        wynik += gl[gdzie] + gl[x] - 2 * gl[lca(gdzie, x)];
        gdzie = x;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
