// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kody sa rozne, wiec kazde miasto ma dokladnie jednego najlepszego partnera (najwiekszy xor - znajdujemy go w drzewie trie po bitach).
// 2. Dozwolone sa tylko pary: miasto i jego najlepszy partner. To graf, w ktorym z kazdego z 2n wierzcholkow wychodzi jedna krawedz.
// 3. Szukamy skojarzenia doskonalego: wierzcholek stopnia 1 musi byc polaczony ze swoim jedynym sasiadem; usuwamy oba i powtarzamy.
// 4. Jesli ktos zostanie bez sasiadow - NIE. Na koncu zostaja same cykle (parzyste, bo graf jest dwudzielny) i bierzemy w nich wybory miast Bajtocji.
// 5. Dwa miasta wybierajace siebie nawzajem daja jedna krawedz, nie dwie.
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

int n;

// dla kazdego x z a numer elementu b o najwiekszym xor
vector<int> best(const vector<ll> &a,const vector<ll> &b){
    vector<array<int,2>> t(1,{0,0});
    t.reserve(60*n+1);
    vector<int> r(n);
    vector<int> leaf(60*n+1,0);
    for(int i=0;i<n;i++){
        int v=0;
        for(int j=59;j>=0;j--){
            int c=b[i]>>j&1;
            if(!t[v][c]){
                t[v][c]=t.size();
                t.pb({0,0});
            }
            v=t[v][c];
        }
        leaf[v]=i;
    }
    for(int i=0;i<n;i++){
        int v=0;
        for(int j=59;j>=0;j--){
            int c=!(a[i]>>j&1);
            v=t[v][c] ? t[v][c] : t[v][!c];
        }
        r[i]=leaf[v];
    }
    return r;
}

void solve(){
    cin >> n;
    vector<ll> a(n),b(n);
    for(ll &x:a) cin >> x;
    for(ll &x:b) cin >> x;
    vector<int> f=best(a,b),h=best(b,a);
    // wierzcholki 0..n-1 to Bajtocja, n..2n-1 to Bitocja
    vector<vector<int>> g(2*n);
    auto edge=[&](int x,int y){ g[x].pb(y); g[y].pb(x); };
    for(int i=0;i<n;i++) edge(i,n+f[i]);
    for(int i=0;i<n;i++) if(f[h[i]]!=i) edge(h[i],n+i);
    vector<int> deg(2*n),mt(2*n,-1),q;
    for(int i=0;i<2*n;i++){
        deg[i]=g[i].size();
        if(deg[i]==1) q.pb(i);
    }
    for(size_t i=0;i<q.size();i++){
        int v=q[i];
        if(mt[v]>=0) continue;
        int u=-1;
        for(int x:g[v]) if(mt[x]<0) u=x;
        if(u<0){ cout << "NIE\n"; return; }
        mt[v]=u;
        mt[u]=v;
        for(int x:g[u]) if(mt[x]<0 && --deg[x]<=1) q.pb(x);
    }
    // pozostale cykle
    for(int i=0;i<n;i++) if(mt[i]<0) mt[i]=n+f[i];
    cout << "TAK\n";
    for(int i=0;i<n;i++) cout << mt[i]-n+1 << (i+1<n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
