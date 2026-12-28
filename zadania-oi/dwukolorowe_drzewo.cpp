// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Krawedz e oddziela poddrzewo rozmiaru s, w ktorym jest w bialych i b czarnych (h = n/2 kazdego koloru). Wklad e do sumy to w(h-w) + b(h-b) = s(n-s)/2 - (w-b)^2/2.
// 2. Wiec wynik = (suma s(n-s) - suma D_e^2)/2, gdzie D_e = (biale - czarne) w poddrzewie. Dla nieparzystego s mamy |D_e| >= 1.
// 3. Ta dolna granica jest osiagalna: odwrocenie kolorow calego poddrzewa nie zmienia |D| wewnatrz niego. W wezle v nieparzystym dzieciom (D = +-1) dajemy na przemian znaki +1, -1, a kolor v domyka sume do 0 lub +-1.
// 4. Odpowiedz = (suma s(n-s) - liczba nieparzystych poddrzew) / 2. Kolor = bazowy kolor XOR liczba odwrocen na sciezce do korzenia.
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
    vector<vector<int>> g(n + 1);
    for(int i = 0; i < n - 1; i++){
        int a, b; cin >> a >> b;
        g[a].pb(b); g[b].pb(a);
    }
    vector<int> ord = {1}, par(n + 1, 0), sz(n + 1, 1), D(n + 1), c(n + 1), flip(n + 1, 0), odd(n + 1, 0);
    for(int i = 0; i < (int)ord.size(); i++){
        int v = ord[i];
        for(int u : g[v]) if(u != par[v]){ par[u] = v; ord.pb(u); }
    }
    ll sum = 0, cntOdd = 0;
    for(int i = n - 1; i >= 0; i--){
        int v = ord[i];
        // nieparzysta liczba nieparzystych dzieci -> suma ich znakow +1, wezel -1
        if(odd[v] % 2 == 0){ c[v] = 1; D[v] = 1; }
        else { c[v] = -1; D[v] = 0; }
        if(v == 1) break;
        int p = par[v];
        sz[p] += sz[v];
        sum += (ll)sz[v] * (n - sz[v]);
        if(D[v] != 0){
            cntOdd++;
            int target = (odd[p] % 2 == 0) ? 1 : -1;
            flip[v] = (D[v] != target);
            odd[p]++;
        }
    }
    string col(n, '0');
    vector<int> acc(n + 1, 0);
    for(int v : ord){
        if(v != 1) acc[v] = acc[par[v]] ^ flip[v];
        col[v - 1] = '0' + ((c[v] == 1) ^ acc[v]);
    }
    cout << (sum - cntOdd) / 2 << endl << col << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
