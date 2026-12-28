// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ustalmy metal v, w ktorym przewozimy przez granice. Koszt to najtansza droga od zlota do v, najtansza droga od v do zlota i polowa ceny v.
// 2. Minimum po v uwzglednia tez najtanszy metal na drodze, wiec daje dokladnie szukany wynik.
// 3. Wystarcza dwa algorytmy Dijkstry z wierzcholka 1: po krawedziach zwyklych i odwroconych.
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
const ll INF = 1e18;
int n, m;

vector<ll> dijkstra(const vector<vector<pair<int,int>>> &g){
    vector<ll> d(n + 1, INF);
    priority_queue<pair<ll,int>, vector<pair<ll,int>>, greater<pair<ll,int>>> q;
    d[1] = 0;
    q.push({0, 1});
    while(!q.empty()){
        auto [x, v] = q.top();
        q.pop();
        if(x > d[v]) continue;
        for(auto [u, c] : g[v]) if(x + c < d[u]){
            d[u] = x + c;
            q.push({d[u], u});
        }
    }
    return d;
}

void solve(){
    cin >> n;
    vector<ll> p(n + 1);
    for(int i = 1; i <= n; i++) cin >> p[i];
    cin >> m;
    vector<vector<pair<int,int>>> g(n + 1), odw(n + 1);
    while(m--){
        int a, b, c;
        cin >> a >> b >> c;
        g[a].pb({b, c});
        odw[b].pb({a, c});
    }
    vector<ll> tam = dijkstra(g), zpow = dijkstra(odw);
    ll wynik = INF;
    for(int i = 1; i <= n; i++) if(tam[i] < INF && zpow[i] < INF) wynik = min(wynik, tam[i] + zpow[i] + p[i] / 2);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
