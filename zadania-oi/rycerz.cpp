// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Miecz typu j bedzie mial wartosc w_j, jesli trasa przejdzie droga o a_j = w_j (kolejnosc nie ma znaczenia). Wartosci w_1, w_2, ... ustalamy po kolei zachlannie, bo liczy sie porzadek leksykograficzny.
// 2. Niech f[S][v] to najkrotsza trasa z 1 do v zaliczajaca co najmniej typy ze zbioru S, a g[S][v] to samo liczone od n.
// 3. Droga e = (u, v) moze dac nowa wartosc, gdy dla pewnego S zachodzi f[S][u] + 1 + g[R - S][v] <= d, gdzie R to ustalone typy, ktorych e sama nie zalicza.
// 4. Po ustaleniu w_j dochodza tylko maski z bitem j. Maske liczymy z mniejszych masek (przejscie droga zaliczajaca typ z maski), a potem rozszerzamy wszerz wewnatrz maski, uzywajac kubelkow po odleglosci.
// 5. Typ o wartosci 0 niczego nie wymaga, wiec go pomijamy. Calosc to O(2^k (n + m)).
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

typedef unsigned short us;
const us INF = 30000;
int n, m, d, k;
int eu[10005], ev[10005], val[10005][10], typ[10005]; // typ = maska ustalonych typow zaliczanych przez droge
vector<int> adj[10005];
vector<vector<us>> f, g;
vector<int> buc[10005];

// liczy warstwe M tablicy t; s = wierzcholek startowy
void layer(vector<vector<us>>& t, int M, int s){
    vector<us> dist(n + 1, INF);
    auto upd = [&](int v, int x){
        if(x <= d && x < dist[v]){
            dist[v] = (us)x;
            buc[x].pb(v);
        }
    };
    if(!M) upd(s, 0);
    for(int i = 0; i < m; i++){
        int c = typ[i] & M;
        if(!c) continue;
        upd(ev[i], t[M ^ c][eu[i]] + 1);
        upd(eu[i], t[M ^ c][ev[i]] + 1);
    }
    for(int x = 0; x <= d; x++){
        for(int i = 0; i < (int)buc[x].size(); i++){
            int v = buc[x][i];
            if(dist[v] != x) continue;
            for(int u : adj[v]) upd(u, x + 1);
        }
        buc[x].clear();
    }
    t.pb(dist);
}

void solve(){
    n = rd(); m = rd(); d = rd(); k = rd();
    for(int i = 0; i < m; i++){
        eu[i] = rd();
        ev[i] = rd();
        for(int j = 0; j < k; j++) val[i][j] = rd();
        adj[eu[i]].pb(ev[i]);
        adj[ev[i]].pb(eu[i]);
    }
    layer(f, 0, 1);
    layer(g, 0, n);
    for(int j = 0; j < k; j++){
        int full = (int)f.size() - 1, best = 0;
        vector<char> ok(m, 0);
        for(int S = 0; S <= full; S++){
            for(int i = 0; i < m; i++){
                int R = full & ~typ[i];
                if(ok[i] || val[i][j] <= best || (S & ~R)) continue;
                int u = eu[i], v = ev[i];
                if(f[S][u] + 1 + g[R ^ S][v] <= d || f[S][v] + 1 + g[R ^ S][u] <= d){
                    ok[i] = 1;
                    best = val[i][j];
                }
            }
        }
        cout << (j ? " " : "") << best;
        if(!best) continue;
        // nowy typ dostaje kolejny bit
        int bit = full + 1;
        for(int i = 0; i < m; i++) if(val[i][j] == best) typ[i] |= bit;
        for(int M = bit; M < 2 * bit; M++){
            layer(f, M, 1);
            layer(g, M, n);
        }
    }
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
