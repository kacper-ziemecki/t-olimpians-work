// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy drzewa Steinera z bledem najwyzej 2 razy. Wystarczy minimalne drzewo rozpinajace na
//    wybranych stacjach, gdzie odlegloscia jest najkrotsza droga (obejscie drzewa kosztuje 2*OPT).
// 2. Takie drzewo znajdziemy jednym Dijkstra startujacym ze wszystkich wybranych stacji naraz:
//    src[v] = najblizsza wybrana stacja, d[v] = odleglosc do niej.
// 3. Krawedz u-v laczy stacje src[u] i src[v] kosztem d[u]+w+d[v]. Na tych krawedziach robimy Kruskala.
// 4. Wynik to wybrane krawedzie razem z drogami od u i v do ich stacji (kazdy odcinek liczony raz).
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

// szybkie wczytywanie nieujemnych liczb
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

int f(vector<int> &p,int v){ while(p[v]!=v) v=p[v]=p[p[v]]; return v; }

void solve(){
    int n=rd(),m=rd();
    vector<int> a(m),b(m),w(m),st(n+2),adj(2*m);
    for(int i=0;i<m;i++){ a[i]=rd(); b[i]=rd(); w[i]=rd(); st[a[i]]++; st[b[i]]++; }
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<m;i++){ adj[--st[a[i]]]=i; adj[--st[b[i]]]=i; }   // numery krawedzi
    vector<int> d(n+1,INT_MAX),src(n+1),par(n+1,-1);
    priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> q;
    for(int k=rd();k--;){ int v=rd(); d[v]=0; src[v]=v; q.push({0,v}); }
    while(!q.empty()){
        auto [x,v]=q.top(); q.pop();
        if(x>d[v]) continue;
        for(int i=st[v];i<st[v+1];i++){
            int e=adj[i], u=a[e]^b[e]^v;
            if(x+w[e]<d[u]){ d[u]=x+w[e]; src[u]=src[v]; par[u]=e; q.push({d[u],u}); }
        }
    }
    // Kruskal na krawedziach laczacych obszary roznych stacji
    vector<int> ord;
    for(int i=0;i<m;i++) if(src[a[i]]!=src[b[i]]) ord.pb(i);
    auto len=[&](int e){ return d[a[e]]+w[e]+d[b[e]]; };
    sort(ord.begin(),ord.end(),[&](int x,int y){ return len(x)<len(y); });
    vector<int> p(n+1),res;
    iota(p.begin(),p.end(),0);
    long long cost=0;
    auto take=[&](int e){ res.pb(e); cost+=w[e]; };
    for(int e:ord){
        int x=f(p,src[a[e]]), y=f(p,src[b[e]]);
        if(x==y) continue;
        p[x]=y;
        take(e);
        // droga do wlasnej stacji; par=-1 oznacza, ze dalej juz wszystko wziete
        for(int v:{a[e],b[e]}) while(par[v]!=-1){
            int g=par[v];
            par[v]=-1;
            take(g);
            v=a[g]^b[g]^v;
        }
    }
    cout << cost << ' ' << res.size() << endl;
    for(int e:res) cout << a[e] << ' ' << b[e] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
