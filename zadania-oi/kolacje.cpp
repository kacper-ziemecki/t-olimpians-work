// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Koszt spotkania w v to dist(p,q) + 2*(odleglosc v od sciezki p-q). Szukamy wiec na sciezce
//    wierzcholka, ktory ma najblizej do restauracji danego rodzaju.
// 2. Zapytania grupujemy wedlug rodzaju i dla kazdego budujemy drzewo wirtualne z restauracji tego
//    rodzaju i koncow zapytan. Laczny rozmiar tych drzew to O(n+q).
// 3. W drzewie wirtualnym liczymy near[v] = odleglosc do najblizszej restauracji (w gore i w dol).
//    Wewnatrz krawedzi wirtualnej nie ma lepszych miejsc niz w jej koncach.
// 4. Minimum near na sciezce do LCA: wierzcholki bierzemy w odwrotnej kolejnosci preorder,
//    odpowiadamy na zapytania z danym LCA, a potem podlaczamy wierzcholek do ojca. Struktura
//    zbiorow rozlacznych z kompresja trzyma minimum na drodze do korzenia.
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

const int N=100005;
const ll INF=1e18;
vector<pii> g[N];
int n,tin[N],par[N],cnt,sp[17][N],up[N],ver[N]; // ver: numer preorder -> wierzcholek
ll dist_[N],near_[N],mn[N];
vector<int> rest[N];             // restauracje danego rodzaju
vector<array<int,3>> ask[N];     // zapytania: p, q, numer

int lca(int u,int v){
    if(u==v) return u;
    int l=tin[u],r=tin[v];
    if(l>r) swap(l,r);
    int k=31-__builtin_clz(r-l);
    // najmniejszy tin ojca na (l,r] wyznacza LCA
    return ver[min(sp[k][l+1],sp[k][r-(1<<k)+1])];
}

// minimum near od v do korzenia jego drzewa (bez korzenia)
ll get(int v){
    static vector<int> path;
    path.clear();
    while(up[v]!=v) path.pb(v), v=up[v];
    for(int i=(int)path.size()-2;i>=0;i--){
        int x=path[i];
        mn[x]=min(mn[x],mn[up[x]]);
        up[x]=v;
    }
    return path.empty() ? INF : mn[path[0]];
}

void solve(){
    n=rd();
    rd();
    for(int i=1;i<=n;i++) rest[rd()].pb(i);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd(),c=rd();
        g[a].pb({b,c});
        g[b].pb({a,c});
    }
    vector<int> st={1};
    while(!st.empty()){
        int v=st.back();
        st.pop_back();
        sp[0][cnt]=tin[par[v]];
        ver[cnt]=v;
        tin[v]=cnt++;
        for(auto &e:g[v])
            if(e.first!=par[v]) par[e.first]=v, dist_[e.first]=dist_[v]+e.second, st.pb(e.first);
    }
    for(int k=1;k<17;k++)
        for(int i=0;i+(1<<k)<=n;i++) sp[k][i]=min(sp[k-1][i],sp[k-1][i+(1<<(k-1))]);
    int q=rd();
    vector<ll> ans(q,-1);
    for(int i=0;i<q;i++){
        int a=rd(),b=rd(),s=rd();
        ask[s].pb({a,b,i});
    }
    auto byTin=[](int a,int b){ return tin[a]<tin[b]; };
    for(int s=1;s<N;s++){
        if(rest[s].empty() || ask[s].empty()) continue;
        // drzewo wirtualne: wierzcholki w kolejnosci preorder
        vector<int> v=rest[s];
        for(auto &x:ask[s]) v.pb(x[0]), v.pb(x[1]);
        sort(v.begin(),v.end(),byTin);
        for(int i=v.size()-1;i;i--) v.pb(lca(v[i-1],v[i]));
        sort(v.begin(),v.end(),byTin);
        v.erase(unique(v.begin(),v.end()),v.end());
        int m=v.size();
        vector<int> p(m);
        for(int x:v) near_[x]=INF, up[x]=x;
        for(int x:rest[s]) near_[x]=0;
        for(int i=1;i<m;i++) p[i]=lca(v[i-1],v[i]);
        auto relax=[&](int a,int b){ near_[a]=min(near_[a],near_[b]+abs(dist_[a]-dist_[b])); };
        for(int i=m-1;i;i--) relax(p[i],v[i]);
        for(int i=1;i<m;i++) relax(v[i],p[i]);
        for(int x:v) mn[x]=near_[x];
        // zapytania od najpozniejszego LCA
        vector<pii> o;
        for(size_t i=0;i<ask[s].size();i++) o.pb({tin[lca(ask[s][i][0],ask[s][i][1])],i});
        sort(o.begin(),o.end());
        for(int i=m-1;i>=0;i--){
            int l=v[i];
            while(!o.empty() && o.back().first==tin[l]){
                auto &x=ask[s][o.back().second];
                o.pop_back();
                ll best=min({near_[l],get(x[0]),get(x[1])});
                ans[x[2]]=dist_[x[0]]+dist_[x[1]]-2*dist_[l]+2*best;
            }
            if(i) up[l]=p[i];
        }
    }
    for(ll x:ans) cout<<x<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
