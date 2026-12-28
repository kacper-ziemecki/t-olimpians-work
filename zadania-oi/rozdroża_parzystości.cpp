// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda droga kosztuje wiecej niz wszystkie wczesniejsze razem. Drzewo rozpinajace budujemy
//    zachlannie z najtanszych drog (DSU), wtedy droga spoza drzewa jest najdrozsza na swoim cyklu.
// 2. Stan drog spoza drzewa mozna wybrac dowolnie, a drogi drzewa sa juz wtedy wyznaczone.
//    O kosztach decyduje najdrozsza rozniaca sie droga, a jest ona spoza drzewa, wiec w k-tym
//    planie stany drog spoza drzewa to kolejne bity liczby k-1. Licza sie tylko pierwsze 60.
// 3. Plan istnieje, gdy suma wymagan jest parzysta i k-1 < 2^(liczba drog spoza drzewa).
// 4. Droga drzewa nad wierzcholkiem v jest wybrana, gdy nieparzysta jest suma wymagan w poddrzewie
//    v i liczby wybranych drog spoza drzewa wychodzacych z poddrzewa. Pierwsze trzymamy w drzewie
//    Fenwicka (xor na preorderze), drugie to parzystosc (maska[v] & (k-1)), gdzie maska[v] to
//    xor masek drog spoza drzewa po poddrzewie.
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
typedef pair<int,int> pii;

const int N=500005;
int n,m,fa[N],id[N],kid[N],par[N],sz[N],tin[N],bit[N];
ll mask[N];
vector<pii> g[N];

int fin(int x){ return fa[x]==x ? x : fa[x]=fin(fa[x]); }
void flip(int i){ for(;i<=n;i+=i&-i) bit[i]^=1; }
int pre(int i){ int r=0; for(;i;i-=i&-i) r^=bit[i]; return r; }

void solve(){
    cin>>n>>m;
    iota(fa,fa+n+1,0);
    int c=0; // liczba drog spoza drzewa
    for(int i=1;i<=m;i++){
        int a,b;
        cin>>a>>b;
        if(fin(a)!=fin(b)){
            fa[fin(a)]=fin(b);
            id[i]=-1;
            g[a].pb({b,i});
            g[b].pb({a,i});
        }
        else{
            if(c<60) mask[a]^=1LL<<c, mask[b]^=1LL<<c;
            id[i]=c++;
        }
    }
    // kolejnosc BFS, rozmiary poddrzew i numeracja preorder
    vector<int> q={1};
    for(int i=0;i<(int)q.size();i++)
        for(auto &x:g[q[i]]) if(x.first!=par[q[i]]) par[x.first]=q[i], kid[x.second]=x.first, q.pb(x.first);
    for(int i=n-1;i>=0;i--){
        int v=q[i];
        sz[v]++;
        sz[par[v]]+=sz[v];
        if(i) mask[par[v]]^=mask[v];
    }
    tin[1]=1;
    for(int v:q){
        int t=tin[v]+1;
        for(auto &x:g[v]) if(x.first!=par[v]) tin[x.first]=t, t+=sz[x.first];
    }
    int odd=0; // parzystosc sumy wymagan
    auto toggle=[&](int v){ odd^=1; flip(tin[v]); };
    for(int i=1;i<=n;i++){
        int x;
        cin>>x;
        if(x) toggle(i);
    }
    ll k;
    cin>>k;
    k--;
    auto ask=[&](int i)->int{
        if(odd || (c<60 && k>>c)) return -1;
        if(id[i]>=0) return id[i]<60 ? k>>id[i]&1 : 0;
        int v=kid[i];
        return pre(tin[v]+sz[v]-1)^pre(tin[v]-1)^__builtin_parityll(mask[v]&k);
    };
    for(int i=1;i<=m;i++) cout<<ask(i)<<(i<m ? ' ' : '\n');
    int z;
    cin>>z;
    while(z--){
        char t;
        ll v;
        cin>>t>>v;
        if(t=='M') toggle(v);
        else if(t=='K') k=v-1;
        else cout<<ask(v)<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
