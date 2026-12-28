// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zablokowane miasto v zawsze psuje 2(n-1) spotkan (v z kazdym w obie strony).
// 2. Jesli v jest punktem artykulacji, graf bez v rozpada sie na czesci s1,s2,... i dochodza pary
//    uporzadkowane z roznych czesci: suma s_i*(n-1-s_i).
// 3. W drzewie DFS czescia jest poddrzewo syna u, gdy low[u]>=in[v]; reszta wierzcholkow to ostatnia czesc.
// 4. DFS bez rekurencji, zeby nie zapelnic stosu.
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

void solve(){
    int n,m;
    cin >> n >> m;
    vector<int> a(m),b(m),st(n+2),adj(2*m);
    for(int i=0;i<m;i++){ cin >> a[i] >> b[i]; st[a[i]]++; st[b[i]]++; }
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<m;i++){ adj[--st[a[i]]]=b[i]; adj[--st[b[i]]]=a[i]; }
    vector<int> in(n+1),low(n+1),sz(n+1,1),cut(n+1),it(st),s={1};
    vector<long long> res(n+1);
    int T=1;
    in[1]=low[1]=T;
    while(!s.empty()){
        int v=s.back();
        if(it[v]<st[v+1]){
            int u=adj[it[v]++];
            if(in[u]) low[v]=min(low[v],in[u]);
            else in[u]=low[u]=++T, s.pb(u);
            continue;
        }
        // v skonczone: przekazujemy wynik ojcu
        s.pop_back();
        long long r=n-1-cut[v];                        // czesc zawierajaca reszte grafu
        res[v]+=r*(n-1-r)+2*(n-1);
        if(s.empty()) break;
        int p=s.back();
        sz[p]+=sz[v];
        low[p]=min(low[p],low[v]);
        if(low[v]>=in[p]) cut[p]+=sz[v], res[p]+=(long long)sz[v]*(n-1-sz[v]);
    }
    for(int i=1;i<=n;i++) cout << res[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
