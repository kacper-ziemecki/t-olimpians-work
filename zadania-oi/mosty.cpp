// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasa istnieje tylko wtedy, gdy kazda wyspa ma parzysty stopien.
// 2. Szukamy binarnie najmniejszej sily X. Dla ustalonego X kazdy most ma 0, 1 lub 2 dozwolone kierunki.
// 3. Po ustaleniu kierunkow cykl Eulera istnieje, gdy do kazdej wyspy wchodzi dokladnie polowa jej mostow.
// 4. Przydzielamy wiec mosty wyspom, na ktorych sie koncza (kazda ma stopien/2 miejsc): skojarzenie ze sciezkami
//    powiekszajacymi.
// 5. Dla najlepszego X wypisujemy cykl Eulera algorytmem Hierholzera.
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

int n,m,X,a[2005],b[2005],l[2005],p[2005],head[2005],deg[1005];
vector<int> in[1005];                     // mosty aktualnie konczace sie na wyspie
bool vis[1005];

// robi na wyspie v miejsce na jeszcze jeden most i go wstawia
bool put(int e,int v){
    if(vis[v]) return false;
    vis[v]=true;
    if((int)in[v].size()<deg[v]/2){ in[v].pb(e); head[e]=v; return true; }
    for(int& f:in[v]){
        int u=a[f]+b[f]-v;                // przekladamy most f na drugi koniec
        if((u==b[f] ? l[f] : p[f])>X) continue;
        if(put(f,u)){ f=e; head[e]=v; return true; }
    }
    return false;
}

bool check(int x){
    X=x;
    for(int v=1;v<=n;v++) in[v].clear();
    for(int e=1;e<=m;e++){
        memset(vis,0,sizeof(vis));
        if(!(l[e]<=X && put(e,b[e])) && !(p[e]<=X && put(e,a[e]))) return false;
    }
    return true;
}

void solve(){
    cin>>n>>m;
    for(int i=1;i<=m;i++){
        cin>>a[i]>>b[i]>>l[i]>>p[i];
        deg[a[i]]++;
        deg[b[i]]++;
    }
    for(int v=1;v<=n;v++) if(deg[v]%2){ cout<<"NIE\n"; return; }
    int lo=0,hi=1000;                     // dla 1000 zawsze sie uda
    while(hi-lo>1){
        int mid=(lo+hi)/2;
        (check(mid) ? hi : lo)=mid;
    }
    check(hi);
    vector<vector<int>> out(n+1);
    for(int e=1;e<=m;e++) out[a[e]+b[e]-head[e]].pb(e);
    vector<pii> st={{1,0}};               // (wyspa, most, ktorym na nia wjechano)
    vector<int> res;
    while(!st.empty()){
        auto [v,e]=st.back();
        if(out[v].empty()) res.pb(e), st.pop_back();
        else{
            int f=out[v].back();
            out[v].pop_back();
            st.pb({head[f],f});
        }
    }
    cout<<hi<<'\n';
    for(int i=m-1;i>=0;i--) cout<<res[i]<<(i?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
