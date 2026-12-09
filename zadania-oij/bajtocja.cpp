// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bajtocja (baj) - I OIG, etap I

    Obserwacje:
    1. Krawędź (p, k, w) należy do pewnego minimalnego drzewa rozpinającego wtedy i tylko
       wtedy, gdy p i k nie są połączone krawędziami o koszcie ściśle mniejszym niż w.
    2. Algorytm Kruskala grupami równych kosztów: dla każdej krawędzi z grupy sprawdzamy
       find(p) != find(k) w stanie sprzed grupy (TAK / NIE), a dopiero potem łączymy
       wszystkie krawędzie grupy.
    Złożoność: O(m log m).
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

vector<int> rep;
int find(int x){ return rep[x] == x ? x : rep[x] = find(rep[x]); }

void solve(){
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> e(m); // {w, p, k}
    for(auto &[w, p, k] : e) cin >> p >> k >> w;
    vector<int> id(m);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int a, int b){ return e[a][0] < e[b][0]; });
    rep.resize(n + 1);
    iota(rep.begin(), rep.end(), 0);
    vector<char> tak(m, 0);
    for(int i = 0; i < m; ){
        int j = i;
        while(j < m && e[id[j]][0] == e[id[i]][0]) j++;
        for(int t = i; t < j; t++) tak[id[t]] = find(e[id[t]][1]) != find(e[id[t]][2]);
        for(int t = i; t < j; t++) rep[find(e[id[t]][1])] = find(e[id[t]][2]);
        i = j;
    }
    string out;
    for(int i = 0; i < m; i++) out += tak[i] ? "TAK\n" : "NIE\n";
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
