// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obrywamy po kolei liscie. To, co zostaje (rdzen), ma stopnie co najmniej 2 i nie ma trojkatow.
// 2. Gdy A stoi w rdzeniu i jest jego ruch, zawsze ucieknie: ma drugiego sasiada, a ten nie sasiaduje z B, bo nie ma trojkatow.
// 3. A dojdzie na pole v przed B tylko wtedy, gdy dA(v) < dB(v). Jesli takie pole jest w rdzeniu, odpowiedz to NIE.
// 4. Inaczej A jest uwieziony w drzewie. Idzie na pole v z dA(v) < dB(v) i tam czeka, wiec wynik to najwieksze dB(v) po takich polach.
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

vector<vector<int>> g;

vector<int> bfs(int s){
    vector<int> d(g.size(), -1);
    queue<int> q;
    d[s] = 0;
    q.push(s);
    while(!q.empty()){
        int v = q.front();
        q.pop();
        for(int u : g[v]) if(d[u] == -1){
            d[u] = d[v] + 1;
            q.push(u);
        }
    }
    return d;
}

void solve(){
    int n, m, a, b;
    cin >> n >> m >> a >> b;
    g.resize(n + 1);
    vector<int> st(n + 1);
    while(m--){
        int u, v;
        cin >> u >> v;
        g[u].pb(v);
        g[v].pb(u);
        st[u]++;
        st[v]++;
    }
    // obrywanie lisci
    vector<bool> rdzen(n + 1, 1);
    queue<int> q;
    for(int v = 1; v <= n; v++) if(st[v] <= 1) q.push(v);
    while(!q.empty()){
        int v = q.front();
        q.pop();
        if(!rdzen[v]) continue;
        rdzen[v] = 0;
        for(int u : g[v]) if(rdzen[u] && --st[u] <= 1) q.push(u);
    }
    vector<int> da = bfs(a), db = bfs(b);
    int wyn = 0;
    for(int v = 1; v <= n; v++) if(da[v] < db[v]){
        if(rdzen[v]){
            cout << "NIE" << endl;
            return;
        }
        wyn = max(wyn, db[v]);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
