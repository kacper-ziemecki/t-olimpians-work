// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Panstwa tworza drzewo: nadmorskie to liscie, a wewnetrzne maja stopien 3.
// 2. Liscie i, j maja wspolnego sasiada wtedy, gdy d[i][k] - d[j][k] jest takie samo dla wszystkich pozostalych k.
// 3. Wspolny sasiad v lezy od i w odleglosci (d[i][j] + d[i][k] - d[j][k]) / 2. Zastepujemy i, j nowym lisciem v.
// 4. Powtarzamy, az zostana 3 liscie, ktore lacza sie w ostatnim panstwie.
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

int d[200][200];
vector<pair<int,int>> g[200]; // sasiad i oplata

void krawedz(int a, int b, int c){
    g[a].pb({b, c});
    g[b].pb({a, c});
}

void solve(){
    int n;
    cin >> n;
    for(int i = 1; i <= n; i++)
        for(int j = 1; j <= n; j++) cin >> d[i][j];
    vector<int> akt(n); // aktualne liscie
    iota(akt.begin(), akt.end(), 1);
    int v = n;
    // czy i oraz j maja wspolnego sasiada
    auto para = [&](int i, int j){
        int r = INT_MAX;
        for(int k : akt) if(k != i && k != j){
            int t = d[i][k] - d[j][k];
            if(r == INT_MAX) r = t;
            if(r != t) return false;
        }
        return true;
    };
    while(akt.size() > 3){
        int a = 0, b = 0;
        for(int i : akt) for(int j : akt) if(!a && i < j && para(i, j)) a = i, b = j;
        akt.erase(find(akt.begin(), akt.end(), a));
        akt.erase(find(akt.begin(), akt.end(), b));
        int k = akt[0], x = (d[a][b] + d[a][k] - d[b][k]) / 2; // odleglosc od a do nowego panstwa
        v++;
        krawedz(a, v, x);
        krawedz(b, v, d[a][b] - x);
        for(int u : akt) d[v][u] = d[u][v] = d[a][u] - x;
        akt.pb(v);
    }
    v++;
    int a = akt[0], b = akt[1], c = akt[2];
    krawedz(a, v, (d[a][b] + d[a][c] - d[b][c]) / 2);
    krawedz(b, v, (d[a][b] + d[b][c] - d[a][c]) / 2);
    krawedz(c, v, (d[a][c] + d[b][c] - d[a][b]) / 2);
    for(int i = 1; i <= v; i++){
        sort(g[i].begin(), g[i].end());
        for(int j = 0; j < (int)g[i].size(); j++)
            cout << (j ? " " : "") << g[i][j].first << ' ' << g[i][j].second;
        cout << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
