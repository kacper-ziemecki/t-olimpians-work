// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ukorzeniamy drzewo. Dla poddrzewa v trzymamy najmniejsza liczbe wyjsc i jeden z dwoch stanow: "w gore" z najmniejszym ladunkiem L albo "zalatwione" z najwieksza liczba osob C, ktore mozna jeszcze przyjac z gory.
// 2. Jedno dodatkowe wyjscie zawsze pozwala zbudowac je w v i przyjac dowolnie wielu ludzi, wiec nie warto psuc minimum liczby wyjsc, a "zalatwione" jest lepsze od "w gore" przy tej samej liczbie wyjsc.
// 3. Dziecko z ladunkiem L <= b wysyla ludzi do v. Gdy L > b, musi dostac wlasne wyjscie (+1) i moze potem przyjac b osob.
// 4. Zalatwione dziecko przyjmie min(C, b) osob.
// 5. Niech W to ludzie w v razem z ladunkami dzieci. Gdy najpojemniejsze dziecko przyjmie W, to v jest zalatwione z zapasem (pojemnosc - W), a inaczej v wysyla W w gore. Korzen w stanie "w gore" wymaga jeszcze jednego wyjscia.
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

// szybkie wczytywanie liczb calkowitych
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N = 1000005;
int n, st[N + 1], nb[2 * N], par[N], ord[N];
int X[N], Y[N];
ll cost[2 * N], a[N], up[N], cap[N]; // up = przepustowosc do ojca, cap = najwieksza pojemnosc dziecka

void solve(){
    n = (int)rd();
    for(int i = 1; i <= n; i++) a[i] = rd();
    vector<ll> b(n);
    for(int i = 1; i < n; i++){
        X[i] = (int)rd();
        Y[i] = (int)rd();
        b[i] = rd();
        st[X[i]]++;
        st[Y[i]]++;
    }
    for(int i = 1; i <= n + 1; i++) st[i] += st[i - 1];
    for(int i = 1; i < n; i++){
        int p = --st[X[i]], r = --st[Y[i]];
        nb[p] = Y[i];
        nb[r] = X[i];
        cost[p] = cost[r] = b[i];
    }
    // kolejnosc wszerz
    int k = 0;
    ord[k++] = 1;
    for(int i = 0; i < k; i++){
        int v = ord[i];
        for(int j = st[v]; j < st[v + 1]; j++){
            int u = nb[j];
            if(u == par[v]) continue;
            par[u] = v;
            up[u] = cost[j];
            ord[k++] = u;
        }
    }
    int res = 0;
    for(int i = n - 1; i >= 0; i--){
        int v = ord[i], p = par[v];
        // a[v] = ludzie w v wraz z ladunkami dzieci
        if(cap[v] >= a[v]){
            cap[p] = max(cap[p], min(cap[v] - a[v], up[v])); // zalatwione
        }
        else if(p && a[v] <= up[v]) a[p] += a[v];            // w gore
        else{
            res++;                                           // wyjscie w v
            cap[p] = max(cap[p], up[v]);
        }
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
