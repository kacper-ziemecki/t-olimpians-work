// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bierzemy L = 11. Dekoder dla kodu c (dlugosc >= 11) liczy v = suma po j < 10 z (c_j XOR c_10) * 2^j. To funkcja liniowa nad GF(2), a jej macierz po usunieciu dowolnej jednej kolumny nadal ma rzad 10.
// 2. Krawedzie miedzy wierzcholkami stopnia >= 11 tworza las. Przetwarzamy go BFS-em od korzeni, wiec kazdy taki wierzcholek ma w chwili przetwarzania co najwyzej jedna ustalona krawedz (do rodzica). Pozostale (>= 10) dobieramy tak, by kod dawal v.
// 3. Ustalona pozycja p z bitem x: dla p < 10 bierzemy c_10 = x XOR bit_p(v), dla p = 10 c_10 = x, w przeciwnym razie c_10 = 0. Reszta to c_j = bit_j(v) XOR c_10, pozycje > 10 sa dowolne.
// 4. Krawedzie przypisujemy w kolejnosci wejscia, wiec listy sasiedztwa budowane w tej kolejnosci od razu daja kolejnosc bitow kodu.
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

typedef pair<int,int> pii;

const int LIM = 11;

void encoder(){
    int t;
    cin >> t;
    int lastN = 1000;
    while(t--){
        int n;
        cin >> n;
        lastN = n;
        vector<vector<pii>> g(n + 1); // (sasiad, numer krawedzi)
        for(int i = 0; i < n - 1; i++){
            int a, b; cin >> a >> b;
            g[a].pb({b, i}); g[b].pb({a, i});
        }
        vector<int> bit(max(n - 1, 0), -1);
        vector<bool> vis(n + 1, false);
        auto high = [&](int v){ return (int)g[v].size() >= LIM; };
        for(int r = 1; r <= n; r++){
            if(!high(r) || vis[r]) continue;
            vector<int> q = {r};
            vis[r] = true;
            for(int qi = 0; qi < (int)q.size(); qi++){
                int v = q[qi], d = g[v].size(), p = -1;
                for(int j = 0; j < d; j++) if(bit[g[v][j].second] != -1) p = j;
                int c10 = 0;
                if(p != -1 && p < 10) c10 = bit[g[v][p].second] ^ ((v >> p) & 1);
                else if(p == 10) c10 = bit[g[v][p].second];
                for(int j = 0; j < d; j++){
                    int e = g[v][j].second;
                    if(bit[e] != -1) continue;
                    if(j < 10) bit[e] = ((v >> j) & 1) ^ c10;
                    else if(j == 10) bit[e] = c10;
                    else bit[e] = 0;
                }
                for(auto [u, e] : g[v]) if(high(u) && !vis[u]){ vis[u] = true; q.pb(u); }
            }
        }
        string s;
        for(int b : bit) s += char('0' + max(b, 0));
        cout << s << endl;
    }
    cout << max(1, min(LIM, lastN - 1)) << endl;
}

void decoder(){
    string c;
    while(cin >> c && c != "end"){
        int v = 0, c10 = c.size() > 10 ? c[10] - '0' : 0;
        for(int j = 0; j < 10 && j < (int)c.size(); j++) v |= ((c[j] - '0') ^ c10) << j;
        cout << v << endl;
    }
}

void solve(){
    string role;
    cin >> role;
    if(role == "encoder") encoder();
    else decoder();
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
