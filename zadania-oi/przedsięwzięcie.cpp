// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Czynnosci i zaleznosci tworza graf skierowany - przedsiewziecie jest wykonalne <=> graf nie ma cyklu (sortowanie topologiczne).
// 2. Najkrotszy czas = najciezsza sciezka w DAG-u (wagi w wierzcholkach).
// 3. Najciezsza sciezka przechodzaca przez v ma wage przed[v] + po[v] - t[v]
//    (przed = najciezsza sciezka konczaca sie w v, po = zaczynajaca sie w v).
// 4. Wydluzenie czynnosci v o d wydluza calosc <=> waga tej sciezki powiekszona o d przekracza wynik.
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

void solve(){
    int n;
    cin >> n;
    vector<ll> t(n + 1), przed(n + 1), po(n + 1);
    vector<int> st(n + 1), kol;
    vector<vector<int>> g(n + 1);
    for(int i = 1; i <= n; i++){
        cin >> t[i] >> st[i];
        for(int j = 0; j < st[i]; j++){
            int a;
            cin >> a;
            g[a].pb(i);
        }
    }

    // sortowanie topologiczne
    for(int i = 1; i <= n; i++) if(!st[i]) kol.pb(i);
    for(int i = 0; i < (int)kol.size(); i++)
        for(int u : g[kol[i]]) if(!--st[u]) kol.pb(u);
    if((int)kol.size() < n){
        cout << "CYKL" << endl;
        return;
    }

    ll wyn = 0;
    for(int v : kol){ // najciezsza sciezka konczaca sie w v
        przed[v] += t[v];
        wyn = max(wyn, przed[v]);
        for(int u : g[v]) przed[u] = max(przed[u], przed[v]);
    }
    reverse(kol.begin(), kol.end());
    for(int v : kol){ // najciezsza sciezka zaczynajaca sie w v
        for(int u : g[v]) po[v] = max(po[v], po[u]);
        po[v] += t[v];
    }

    cout << wyn << endl;
    int q;
    cin >> q;
    while(q--){
        int m, d;
        cin >> m >> d;
        cout << (przed[m] + po[m] - t[m] + d > wyn ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
