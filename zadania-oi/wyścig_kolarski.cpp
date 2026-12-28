// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Lokalizacja jest dozwolona dokladnie wtedy, gdy (bez kierunkow) przylega do drogi, ktora nie jest mostem, czyli lezy na jakims cyklu nieskierowanym. Skoro wszystko jest osiagalne z 1, odwrocenie jednej z dwoch drog do tego samego miejsca tworzy cykl skierowany.
// 2. Mosty znajdujemy przejsciem w glab (funkcja low). Petle i drogi wielokrotne nie sa mostami.
// 3. Nowa droga x-y tworzy cykl ze sciezka miedzy x i y, wiec dozwolone staja sie wszystkie niedozwolone lokalizacje na sciezce x-y w drzewie przeszukiwania.
// 4. Ich liczbe daja sumy prefiksowe od korzenia i najnizszy wspolny przodek (rozklad na sciezki ciezkie).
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

const int N = 1000005;
int n, m, q;
int st[N], nb[2 * N], id[2 * N], it[N], a[N], b[N]; // lista sasiedztwa i krawedzie
int par[N], pe[N], dfn[N], low[N], ord[N], sz[N], heavy[N], top[N], dep[N], bad[N], sum[N];

int lca(int x, int y){
    while(top[x] != top[y]){
        if(dep[top[x]] < dep[top[y]]) swap(x, y);
        x = par[top[x]];
    }
    return dep[x] < dep[y] ? x : y;
}

void solve(){
    n = rd(); m = rd();
    for(int i = 1; i <= m; i++){
        a[i] = rd();
        b[i] = rd();
        st[a[i]]++;
        st[b[i]]++;
    }
    for(int i = 1; i <= n; i++) st[i] += st[i - 1];
    for(int i = 1; i <= m; i++){
        for(int t = 0; t < 2; t++){
            int p = --st[a[i]];
            nb[p] = b[i];
            id[p] = i;
            swap(a[i], b[i]);
        }
    }
    st[n + 1] = 2 * m;
    // przejscie w glab bez rekurencji
    fill(bad + 1, bad + n + 1, 1); // 1 = lokalizacja niedozwolona
    for(int i = 1; i <= n; i++) it[i] = st[i];
    int T = 0, v = 1;
    dfn[1] = low[1] = ++T;
    ord[T] = 1;
    while(v){
        if(it[v] == st[v + 1]){
            int p = par[v];
            if(p){
                low[p] = min(low[p], low[v]);
                if(low[v] < dfn[v]) bad[v] = bad[p] = 0; // krawedz do ojca nie jest mostem
            }
            v = p;
            continue;
        }
        int u = nb[it[v]], e = id[it[v]];
        it[v]++;
        if(e == pe[v]) continue;
        if(!dfn[u]){
            par[u] = v;
            pe[u] = e;
            dep[u] = dep[v] + 1;
            dfn[u] = low[u] = ++T;
            ord[T] = u;
            v = u;
        }
        else{
            low[v] = min(low[v], dfn[u]);
            bad[v] = bad[u] = 0; // krawedz spoza drzewa
        }
    }
    for(int i = n; i > 1; i--){
        int x = ord[i], p = par[x];
        sz[x]++;
        sz[p] += sz[x];
        if(!heavy[p] || sz[x] > sz[heavy[p]]) heavy[p] = x;
    }
    int base = 0;
    for(int i = 1; i <= n; i++){
        int x = ord[i];
        top[x] = heavy[par[x]] == x && x != 1 ? top[par[x]] : x;
        sum[x] = sum[par[x]] + bad[x];
        base += !bad[x];
    }
    cout << base << endl;
    q = rd();
    while(q--){
        int x = rd(), y = rd(), l = lca(x, y);
        cout << base + sum[x] + sum[y] - 2 * sum[l] + bad[l] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
