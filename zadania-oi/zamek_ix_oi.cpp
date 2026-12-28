// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kwota w sakiewce jest mala, wiec stanem jest para (komnata, wydana kwota) - najwyzej 100 * 1000 stanow.
// 2. Kazde wejscie kosztuje co najmniej 1, wiec stany mozna liczyc w kolejnosci rosnacej kwoty.
// 3. Dla kazdego stanu pamietamy poprzednia komnate i na koncu odtwarzamy droge od (k, s). Oplate za komnate wejsciowa tez trzeba doliczyc.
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

int skad[1005][105]; // poprzednia komnata, 0 - stan nieosiagalny, -1 - poczatek

void solve(){
    int n, m, w, k, s;
    cin >> n >> m >> w >> k >> s;
    vector<int> o(n + 1);
    for(int i = 1; i <= n; i++) cin >> o[i];
    vector<vector<int>> g(n + 1);
    while(m--){
        int x, y;
        cin >> x >> y;
        g[x].pb(y);
        g[y].pb(x);
    }
    if(o[w] <= s) skad[o[w]][w] = -1;
    for(int c = 1; c <= s; c++)
        for(int v = 1; v <= n; v++) if(skad[c][v])
            for(int u : g[v]) if(c + o[u] <= s) if(!skad[c + o[u]][u]) skad[c + o[u]][u] = v;
    // odtwarzanie drogi od konca
    vector<int> droga;
    for(int v = k, c = s; v > 0; ){
        droga.pb(v);
        int p = skad[c][v];
        c -= o[v];
        v = p;
    }
    for(int i = droga.size() - 1; i >= 0; i--) cout << droga[i] << (i ? ' ' : endl);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
