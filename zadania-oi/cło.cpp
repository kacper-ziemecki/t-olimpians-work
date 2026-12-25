// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazde miasto potrzebuje wlasnej krawedzi, wiec spojna skladowa musi miec przynajmniej tyle krawedzi
//    co wierzcholkow, czyli zawierac cykl. To tez wystarcza.
// 2. Find-union znajduje w skladowej krawedz a-b zamykajaca cykl. Miasto a pobiera clo na niej.
// 3. Bez tej krawedzi skladowa jest nadal spojna: BFS z a daje kazdemu innemu miastu krawedz do jego ojca.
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

int n,m,p[100005],res[100005],A[200005],B[200005];
vector<int> adj[100005];
int f(int v){ while(p[v]!=v) v=p[v]=p[p[v]]; return v; }

void solve(){
    cin >> n >> m;
    iota(p,p+n+1,0);
    vector<int> extra;                     // krawedzie zamykajace cykl
    for(int i=0;i<m;i++){
        cin >> A[i] >> B[i];
        adj[A[i]].pb(i); adj[B[i]].pb(i);
        int x=f(A[i]), y=f(B[i]);
        if(x==y) extra.pb(i); else p[x]=y;
    }
    vector<int> q;
    vector<bool> done(n+1);
    for(int e:extra) if(!done[f(A[e])]){
        done[f(A[e])]=1;
        res[A[e]]=B[e];
        q.assign(1,A[e]);
        for(size_t h=0;h<q.size();h++) for(int x:adj[q[h]]){
            int u=A[x]^B[x]^q[h];
            if(x!=e && !res[u]) res[u]=q[h], q.pb(u);
        }
    }
    for(int i=1;i<=n;i++) if(!res[i]){ cout << "NIE" << endl; return; }
    cout << "TAK" << endl;
    for(int i=1;i<=n;i++) cout << res[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
