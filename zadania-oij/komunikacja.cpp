// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Komunikacja (kom) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Zadowolenie to suma C(s, 2) po rozmiarach s spójnych składowych (DSU).
    2. Każda nowa droga może połączyć dwie składowe, więc k dróg skleja co najwyżej k + 1 składowych.
    3. C(s, 2) jest wypukła, więc najlepiej skleić k + 1 największych składowych w jedną.
       Wynik do ~2 * 10^10 - long long.
    Złożoność: O((n + m) * alfa(n) + n log n).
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
int find(int v){
    while(par[v] != v){ par[v] = par[par[v]]; v = par[v]; }
    return v;
}

void solve(){
    int n, m, k;
    cin >> n >> m >> k;
    par.resize(n + 1); sz.assign(n + 1, 1);
    iota(par.begin(), par.end(), 0);
    for(int i = 0; i < m; i++){
        int a, b;
        cin >> a >> b;
        a = find(a); b = find(b);
        if(a == b) continue;
        if(sz[a] < sz[b]) swap(a, b);
        par[b] = a; sz[a] += sz[b];
    }
    vector<long long> s;
    for(int v = 1; v <= n; v++) if(find(v) == v) s.pb(sz[v]);
    sort(s.rbegin(), s.rend());
    long long duza = 0, wynik = 0;
    for(int i = 0; i < (int)s.size(); i++){
        if(i <= k) duza += s[i];             // k + 1 największych sklejamy
        else wynik += s[i] * (s[i] - 1) / 2;
    }
    wynik += duza * (duza - 1) / 2;
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
