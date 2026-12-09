// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Metro (met) - XI OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Stacje o tej samej współrzędnej x (albo y) są połączone bezpośrednio, a przesiadki są dowolne -
       pytamy więc o spójne składowe grafu.
    2. Wystarczy połączyć w DSU każdą stację z pierwszą napotkaną stacją o tym samym x
       oraz o tym samym y (mapy x -> stacja, y -> stacja).
    3. Odpowiedź TAK, gdy a i b mają wspólnego reprezentanta.
    Złożoność: O((n + t) log n).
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

vector<int> par, sz;
int find(int v){ return par[v] == v ? v : par[v] = find(par[v]); }
void unite(int a, int b){
    a = find(a); b = find(b);
    if(a == b) return;
    if(sz[a] < sz[b]) swap(a, b); // łączenie według rozmiaru - płytkie drzewa
    par[b] = a; sz[a] += sz[b];
}

void solve(){
    int n, t;
    cin >> n >> t;
    par.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(par.begin(), par.end(), 0);
    map<int,int> poX, poY; // współrzędna -> pierwsza stacja z tą współrzędną
    for(int i = 1; i <= n; i++){
        int x, y;
        cin >> x >> y;
        auto itx = poX.find(x);
        if(itx == poX.end()) poX[x] = i; else unite(i, itx->second);
        auto ity = poY.find(y);
        if(ity == poY.end()) poY[y] = i; else unite(i, ity->second);
    }
    while(t--){
        int a, b;
        cin >> a >> b;
        cout << (find(a) == find(b) ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
