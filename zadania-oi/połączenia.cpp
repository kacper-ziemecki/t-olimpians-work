// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ustalmy miasto poczatkowe. Droga nr i do v to pewna droga nr j do jego poprzednika u i krawedz u-v.
// 2. Dla v trzymamy kopiec kandydatow: z kazdego poprzednika najwyzej jedna, najkrotsza jeszcze nieuzyta droga. Po wzieciu drogi nr j przez u wstawiamy droge nr j+1 przez u, a gdy jej nie znamy, liczymy ja rekurencyjnie.
// 3. Najkrotsze drogi liczymy Dijkstra. Krawedzie sa dodatnie, wiec rekurencja schodzi do coraz krotszych drog i sie konczy.
// 4. Dla kazdego poczatku powstaje najwyzej 100 drog do kazdego miasta, wiec calosc to okolo 100 * 100 * 100 operacji na kopcu.
// 5. Droga pusta nie jest trasa, dlatego w miescie poczatkowym pomijamy droge o dlugosci 0.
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

const int N = 105, INF = 1e9;

struct Droga{
    int dl, u, j; // dlugosc, poprzednik, numer drogi do poprzednika
    bool operator<(const Droga &b) const{ return dl > b.dl; }
};

int n, m, w[N][N], zrodlo;
vector<Droga> d[N];           // znalezione drogi do v, od najkrotszej
priority_queue<Droga> kop[N]; // kandydaci
bool gotowy[N], koniec[N];

// znajduje kolejna droge do v
void nastepna(int v){
    if(koniec[v]) return;
    Droga ost = d[v].back();
    if(!gotowy[v]){
        // najkrotsze drogi przez pozostalych poprzednikow
        gotowy[v] = 1;
        for(int u = 1; u <= n; u++)
            if(w[u][v] && u != ost.u && !d[u].empty()) kop[v].push({d[u][0].dl + w[u][v], u, 0});
    }
    if(ost.u){
        int u = ost.u, j = ost.j + 1;
        if((int)d[u].size() == j) nastepna(u);
        if((int)d[u].size() > j) kop[v].push({d[u][j].dl + w[u][v], u, j});
    }
    if(kop[v].empty()){
        koniec[v] = 1;
        return;
    }
    d[v].pb(kop[v].top());
    kop[v].pop();
}

void dijkstra(){
    vector<int> odl(n + 1, INF), oj(n + 1);
    vector<bool> byl(n + 1);
    for(int i = 1; i <= n; i++){
        d[i].clear();
        kop[i] = {};
        gotowy[i] = koniec[i] = 0;
    }
    odl[zrodlo] = 0;
    while(1){
        int v = 0;
        for(int i = 1; i <= n; i++) if(!byl[i] && odl[i] < INF && (!v || odl[i] < odl[v])) v = i;
        if(!v) break;
        byl[v] = 1;
        d[v].pb({odl[v], oj[v], 0});
        for(int u = 1; u <= n; u++) if(w[v][u] && odl[v] + w[v][u] < odl[u]){
            odl[u] = odl[v] + w[v][u];
            oj[u] = v;
        }
    }
}

void solve(){
    cin >> n >> m;
    while(m--){
        int a, b, c;
        cin >> a >> b >> c;
        w[a][b] = c;
    }
    int q;
    cin >> q;
    // zapytania grupujemy po miescie poczatkowym
    vector<vector<array<int,3>>> zap(n + 1);
    vector<int> wynik(q, -1);
    for(int i = 0; i < q; i++){
        int a, b, k;
        cin >> a >> b >> k;
        zap[a].pb({b, k, i});
    }
    for(zrodlo = 1; zrodlo <= n; zrodlo++) if(!zap[zrodlo].empty()){
        dijkstra();
        for(auto [v, k, i] : zap[zrodlo]){
            if(d[v].empty()) continue;
            int nr = v == zrodlo ? k : k - 1;
            while((int)d[v].size() <= nr && !koniec[v]) nastepna(v);
            if((int)d[v].size() > nr) wynik[i] = d[v][nr].dl;
        }
    }
    for(int x : wynik) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
