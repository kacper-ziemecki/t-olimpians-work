// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy binarnie czasu t i liczymy, ile co najmniej komor trzeba podpalic, by kazdy dynamit byl w odleglosci <=t.
// 2. Zachlannie od lisci: podpalamy dopiero wtedy, gdy najdalszy nieobsluzony dynamit w poddrzewie jest dokladnie
//    w odleglosci t.
// 3. Dla wierzcholka pamietamy odleglosc najdalszego nieobsluzonego dynamitu i najblizszej podpalonej komory.
//    Gdy ich suma jest <=t, dynamity w poddrzewie sa obsluzone.
// 4. Wierzcholki przegladamy od konca kolejnosci BFS: O(n log n) bez rekurencji.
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

void solve(){
    const int INF=1e9;
    int n=rd(),m=rd();
    vector<int> d(n+1),par(n+1),q={1};
    for(int i=1;i<=n;i++) d[i]=rd();
    vector<vector<int>> g(n+1);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b);
        g[b].pb(a);
    }
    for(int i=0;i<(int)q.size();i++) for(int u:g[q[i]]) if(u!=par[q[i]]) par[u]=q[i], q.pb(u);
    vector<int> far(n+1),near(n+1);
    auto need=[&](int t){
        int cnt=0;
        fill(far.begin(),far.end(),-INF);
        fill(near.begin(),near.end(),INF);
        for(int i=n-1;i>=0;i--){
            int v=q[i],p=par[v];
            if(d[v]) far[v]=max(far[v],0);
            if(far[v]+near[v]<=t) far[v]=-INF;
            if(far[v]==t || (!p && far[v]>=0)) cnt++, near[v]=0, far[v]=-INF;
            far[p]=max(far[p],far[v]+1);
            near[p]=min(near[p],near[v]+1);
        }
        return cnt;
    };
    int lo=-1,hi=n;
    while(hi-lo>1){
        int t=(lo+hi)/2;
        (need(t)<=m ? hi : lo)=t;
    }
    cout<<hi<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
