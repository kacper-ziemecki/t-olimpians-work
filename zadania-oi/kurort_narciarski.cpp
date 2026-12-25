// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Punktow jest najwyzej 2000, wiec stanem jest para (polana, wydane punkty).
// 2. Trasy sa darmowe: przy ustalonej liczbie wydanych punktow rozchodzimy sie nimi przeszukiwaniem grafu.
// 3. Wyciag prowadzi do stanu z wieksza liczba wydanych punktow, wiec kolejne poziomy liczymy rosnaco. Calosc to O(s * (n + k + m)).
// 4. Wynik to s minus najwiekszy poziom, na ktorym osiagnieto polane z Bajtyrku (numer najwyzej n').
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

bitset<1005> byl[2005]; // byl[c][v] - da sie byc w v po wydaniu c punktow

void solve(){
    int n, dol, k, m, b, s;
    cin >> n >> dol >> k;
    vector<vector<int>> g(n + 1);
    vector<vector<pair<int,int>>> w(n + 1);
    while(k--){
        int x, y;
        cin >> x >> y;
        g[x].pb(y);
    }
    cin >> m;
    while(m--){
        int x, y, r;
        cin >> x >> y >> r;
        w[x].pb({y, r});
    }
    cin >> b >> s;
    byl[0][b] = 1;
    int naj = 0;
    vector<int> q;
    for(int c = 0; c <= s; c++){
        q.clear();
        for(int v = byl[c]._Find_first(); v < 1005; v = byl[c]._Find_next(v)) q.pb(v);
        for(int i = 0; i < (int)q.size(); i++){
            int v = q[i];
            if(v <= dol) naj = c;
            for(int u : g[v]) if(!byl[c][u]){
                byl[c][u] = 1;
                q.pb(u);
            }
            for(auto [u, r] : w[v]) if(c + r <= s) byl[c + r][u] = 1;
        }
    }
    cout << s - naj << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
