// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Parada to zamknieta sciezka bez powtorzen krawedzi, wiec krawedz moze byc jej czescia wtedy i tylko wtedy, gdy nie jest mostem. Krawedzie tylko dochodza, wiec szukamy pierwszego roku, w ktorym krawedz lezy na cyklu.
// 2. Krawedzie laczace rozne skladowe (w kolejnosci lat) tworza drzewo rozpinajace T. Krawedz spoza T z roku t zamyka cykl z sciezka w T miedzy swoimi koncami, a ta sciezka istniala juz w roku t.
// 3. Przetwarzamy krawedzie spoza T rosnaco po roku. Kazda dostaje odpowiedz t, a krawedzie drzewa na jej sciezce, jeszcze nie pomalowane, tez t.
// 4. Malowanie przez DSU skaczace do najblizszego przodka z niepomalowana krawedzia do rodzica daje lacznie O((n + m) alfa). Niepomalowane krawedzie drzewa to mosty na zawsze, czyli -1.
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

vector<int> dsu;
int fnd(int x){
    while(dsu[x] != x){ dsu[x] = dsu[dsu[x]]; x = dsu[x]; }
    return x;
}

void solve(){
    int n, m;
    cin >> n >> m;
    vector<int> U(m), V(m);
    vector<char> inTree(m, 0);
    dsu.resize(n + 1);
    iota(dsu.begin(), dsu.end(), 0);
    vector<int> deg(n + 1, 0);
    for(int i = 0; i < m; i++){
        cin >> U[i] >> V[i];
        int a = fnd(U[i]), b = fnd(V[i]);
        if(a != b){ dsu[a] = b; inTree[i] = 1; deg[U[i]]++; deg[V[i]]++; }
    }
    // drzewo w formacie CSR
    vector<int> st(n + 2, 0);
    for(int v = 1; v <= n; v++) st[v + 1] = st[v] + deg[v];
    vector<int> adjV(2 * (n - 1) + 1), adjE(2 * (n - 1) + 1), pos(st.begin(), st.end());
    for(int i = 0; i < m; i++) if(inTree[i]){
        adjV[pos[U[i]]] = V[i]; adjE[pos[U[i]]++] = i;
        adjV[pos[V[i]]] = U[i]; adjE[pos[V[i]]++] = i;
    }
    vector<int> par(n + 1, 0), parE(n + 1, -1), dep(n + 1, 0), q = {1};
    vector<char> vis(n + 1, 0);
    vis[1] = 1;
    for(int qi = 0; qi < (int)q.size(); qi++){
        int v = q[qi];
        for(int j = st[v]; j < st[v + 1]; j++){
            int u = adjV[j];
            if(!vis[u]){ vis[u] = 1; par[u] = v; parE[u] = adjE[j]; dep[u] = dep[v] + 1; q.pb(u); }
        }
    }
    // dsu[v] = najblizszy przodek (lub v) z niepomalowana krawedzia do rodzica
    iota(dsu.begin(), dsu.end(), 0);
    vector<int> ans(m, -1);
    for(int i = 0; i < m; i++){
        if(inTree[i]) continue;
        ans[i] = i + 1;
        int a = fnd(U[i]), b = fnd(V[i]);
        while(a != b){
            if(dep[a] < dep[b]) swap(a, b);
            ans[parE[a]] = i + 1;
            dsu[a] = par[a];
            a = fnd(a);
        }
    }
    string out;
    for(int i = 0; i < m; i++){ out += to_string(ans[i]); out += (i + 1 == m ? '\n' : ' '); }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
