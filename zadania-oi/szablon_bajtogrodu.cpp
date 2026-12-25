// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasa pokrywajaca krawedz ustalonego liscia musi sie w nim zaczynac albo konczyc, wiec kandydatow na szablon jest najwyzej 2n.
// 2. Kazdej z n^2 skierowanych tras liczymy hasz napisu (DFS z kazdego wierzcholka) i wrzucamy ja do listy jej kandydata.
// 3. Pokrycie krawedzi przez trasy kandydata sprawdzamy drzewem roznic: +1 na obu koncach, -2 w LCA, potem sumy poddrzew.
//    Koszt to O(n) na kandydata i O(1) na trase, razem O(n^2).
// 4. LCA(u,v) przy ustalonym u: gdy v jest przodkiem u, to v, a w przeciwnym razie LCA(u, ojciec v).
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

const int N=2005;
const ll M1=1000000007,M2=998244353;
int n,par[N],ord[N];
char up[N];
vector<pair<int,char>> g[N];
short lca[N][N];

// wywoluje fun(v, hasz trasy u->v, hasz trasy v->u) dla kazdego v != u
template<class F> void walk(int u,F fun){
    struct S{ int v,p; ll a,b,c,d,x,y; };    // hasze trasy (a,b), odwrotnej (c,d) oraz potegi podstawy
    static vector<S> st;
    st.assign(1,{u,0,0,0,0,0,1,1});
    while(!st.empty()){
        S s=st.back();
        st.pop_back();
        if(s.v!=u) fun(s.v,s.a<<32|s.b,s.c<<32|s.d);
        for(auto [w,ch]:g[s.v]) if(w!=s.p){
            ll t=ch-'A'+1;
            st.pb({w,s.v,(s.a*131+t)%M1,(s.b*137+t)%M2,(s.c+t*s.x)%M1,(s.d+t*s.y)%M2,s.x*131%M1,s.y*137%M2});
        }
    }
}

void solve(){
    cin >> n;
    for(int i=1;i<n;i++){
        int a,b;
        char c;
        cin >> a >> b >> c;
        g[a].pb({b,c});
        g[b].pb({a,c});
    }
    // drzewo ukorzenione w 1
    int k=0;
    ord[k++]=1;
    for(int i=0;i<k;i++)
        for(auto [u,c]:g[ord[i]]) if(u!=par[ord[i]]) par[u]=ord[i], up[u]=c, ord[k++]=u;
    vector<char> anc(n+1);
    for(int u=1;u<=n;u++){
        fill(anc.begin(),anc.end(),0);
        for(int v=u;v;v=par[v]) anc[v]=1;
        for(int i=0;i<n;i++){
            int v=ord[i];
            lca[u][v]=anc[v] ? v : lca[u][par[v]];
        }
    }
    // kandydaci: trasy z liscia i do liscia
    int leaf=1;
    while(g[leaf].size()!=1) leaf++;
    unordered_map<ll,int> id;
    id.reserve(1<<14);
    vector<pii> cand;                        // (poczatek, koniec) przykladowej trasy
    walk(leaf,[&](int v,ll a,ll b){
        if(id.emplace(a,cand.size()).second) cand.pb({leaf,v});
        if(id.emplace(b,cand.size()).second) cand.pb({v,leaf});
    });
    vector<vector<pair<short,short>>> occ(cand.size());
    for(int u=1;u<=n;u++)
        walk(u,[&](int v,ll a,ll){
            auto it=id.find(a);
            if(it!=id.end()) occ[it->second].pb({u,v});
        });
    vector<string> res;
    vector<int> d(n+1);
    for(size_t i=0;i<cand.size();i++){
        fill(d.begin(),d.end(),0);
        for(auto [u,v]:occ[i]) d[u]++, d[v]++, d[lca[u][v]]-=2;
        bool ok=true;
        for(int j=n-1;j && ok;j--){
            int v=ord[j];
            ok=d[v]>0;
            d[par[v]]+=d[v];
        }
        if(!ok) continue;
        // odtworzenie napisu: u w gore do LCA, potem w dol do v
        string s,t;
        int l=lca[cand[i].first][cand[i].second];
        for(int v=cand[i].first;v!=l;v=par[v]) s+=up[v];
        for(int v=cand[i].second;v!=l;v=par[v]) t+=up[v];
        reverse(t.begin(),t.end());
        res.pb(s+t);
    }
    sort(res.begin(),res.end());
    cout << res.size() << '\n';
    for(auto &s:res) cout << s << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
