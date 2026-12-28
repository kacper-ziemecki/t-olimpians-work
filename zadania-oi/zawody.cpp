// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasa to: wyjscie z 1 do sasiada u, najkrotsza droga bez komnaty 1 do innego sasiada v i powrot do 1. Szukamy najtanszej pary u != v.
// 2. Numery u i v roznia sie na jakims bicie. Dla kazdego bitu dzielimy sasiadow na dwie grupy: z jednej wychodzimy, do drugiej wracamy (i na odwrot).
// 3. Dla jednego podzialu wystarczy jedna Dijkstra z wielu zrodel: na start odl[u] = czas(1 -> u).
// 4. Razem 2 * 13 przebiegow Dijkstry na malym grafie.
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

int n, m;
vector<pair<int, int>> g[5005];
int tam[5005], wroc[5005]; // czasy 1 -> v oraz v -> 1 (0, gdy v nie jest sasiadem)

// wychodzimy do sasiadow z bitem b rownym s, wracamy od pozostalych
int trasa(int b, int s){
    vector<int> d(n + 1, 1e9);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> q;
    for(int v = 2; v <= n; v++) if(tam[v] && (v >> b & 1) == s) d[v] = tam[v], q.push({d[v], v});
    int naj = 1e9;
    while(!q.empty()){
        auto [x, v] = q.top();
        q.pop();
        if(x > d[v]) continue;
        if(wroc[v] && (v >> b & 1) != s) naj = min(naj, x + wroc[v]);
        for(auto [u, c] : g[v]) if(d[u] > x + c) d[u] = x + c, q.push({d[u], u});
    }
    return naj;
}

void solve(){
    cin >> n >> m;
    while(m--){
        int a, b, c, d;
        cin >> a >> b >> c >> d;
        if(b == 1) swap(a, b), swap(c, d);
        if(a == 1) tam[b] = c, wroc[b] = d;
        else g[a].pb({b, c}), g[b].pb({a, d});
    }
    int wyn = 1e9;
    for(int b = 0; b < 13; b++) wyn = min({wyn, trasa(b, 0), trasa(b, 1)});
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
