// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda droga jest przejezdzana dwa razy, wiec poddrzewa odwiedzamy w calosci, jedno po drugim.
// 2. f[v] - czas od wjazdu do v do zakonczenia instalacji w calym poddrzewie, sz[v] - rozmiar poddrzewa.
//    Dziecko u odwiedzone po t minutach konczy w t+f[u], a nastepne czeka jeszcze 2*sz[u].
// 3. Zamiana dwoch sasiednich dzieci pokazuje, ze najlepiej isc w kolejnosci malejacego f[u]-2*sz[u].
// 4. Bajtazar instaluje gre na koncu, po 2(n-1) minutach.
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

void solve(){
    int n=rd();
    vector<int> c(n+1),par(n+1),q={1},f(n+1),sz(n+1,1);
    for(int i=1;i<=n;i++) c[i]=rd();
    vector<vector<int>> g(n+1);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    for(int i=0;i<(int)q.size();i++) for(int u:g[q[i]]) if(u!=par[q[i]]) par[u]=q[i], q.pb(u);
    reverse(q.begin(),q.end());
    vector<pii> kids;
    for(int v:q){
        kids.clear();
        for(int u:g[v]) if(u!=par[v]) kids.pb({f[u]-2*sz[u],u}), sz[v]+=sz[u];
        sort(kids.rbegin(),kids.rend());
        if(v!=1) f[v]=c[v];
        int t=1;
        for(auto [x,u]:kids) f[v]=max(f[v],t+f[u]), t+=2*sz[u];
    }
    cout<<max(f[1],2*(n-1)+c[1])<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
