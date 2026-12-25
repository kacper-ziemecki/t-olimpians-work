// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda partia to krawedz, ktora kierujemy od zwyciezcy do przegranego. Chcemy zminimalizowac najwieksza liczbe wygranych.
// 2. Odwrocenie wynikow wzdluz sciezki od v do u zabiera jedna wygrana graczowi v i daje ja u. Reszta sciezki bez zmian.
// 3. Dla ustalonego k odwracamy sciezki od graczy z wiecej niz k wygranymi do graczy z mniej niz k. Gdy sciezki nie ma, to k jest za male. To zwykly maksymalny przeplyw.
// 4. Szukamy wielu najkrotszych sciezek naraz (algorytm Dinica): BFS liczy poziomy, DFS odwraca sciezki.
// 5. Najmniejsze k szukamy binarnie, startujac od wyniku zachlannego.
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

int n, m;
int a[10005], b[10005], kto[10005];             // kto - zwyciezca partii
int licz[10005], poz[10005], it[10005];         // liczba wygranych, poziom w BFS, wskaznik w DFS
vector<int> g[10005];

// przekazuje jedna wygrana z v do kogos, kto ma mniej niz k
bool dfs(int v, int k){
    if(licz[v] < k) return 1;
    for(; it[v] < (int)g[v].size(); it[v]++){
        int e = g[v][it[v]], u = a[e] ^ b[e] ^ v;
        if(kto[e] != v || poz[u] != poz[v] + 1 || !dfs(u, k)) continue;
        kto[e] = u;
        licz[v]--;
        licz[u]++;
        return 1;
    }
    return 0;
}

// czy da sie zejsc do najwyzej k wygranych kazdego gracza
bool ok(int k){
    while(true){
        vector<int> q;
        fill(poz, poz + n + 1, -1);
        fill(it, it + n + 1, 0);
        for(int v = 1; v <= n; v++) if(licz[v] > k) poz[v] = 0, q.pb(v);
        int zrodla = q.size();
        if(!zrodla) return 1;
        bool jest = 0;
        for(int i = 0; i < (int)q.size(); i++){
            int v = q[i];
            jest |= licz[v] < k;
            for(int e : g[v]) if(kto[e] == v){
                int u = a[e] ^ b[e] ^ v;
                if(poz[u] < 0) poz[u] = poz[v] + 1, q.pb(u);
            }
        }
        if(!jest) return 0;
        for(int i = 0; i < zrodla; i++) while(licz[q[i]] > k && dfs(q[i], k));
    }
}

void solve(){
    cin >> n >> m;
    for(int i = 0; i < m; i++){
        cin >> a[i] >> b[i];
        g[a[i]].pb(i);
        g[b[i]].pb(i);
        kto[i] = licz[a[i]] < licz[b[i]] ? a[i] : b[i]; // na start wygrywa ten, kto ma mniej
        licz[kto[i]]++;
    }
    int l = (m + n - 1) / n, p = *max_element(licz + 1, licz + n + 1);
    while(l < p){
        int s = (l + p) / 2;
        vector<int> kto2(kto, kto + m), licz2(licz, licz + n + 1);
        if(ok(s)) p = s;
        else{
            l = s + 1;
            copy(kto2.begin(), kto2.end(), kto);
            copy(licz2.begin(), licz2.end(), licz);
        }
    }
    cout << p << endl;
    for(int i = 0; i < m; i++) cout << (kto[i] == a[i]) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
