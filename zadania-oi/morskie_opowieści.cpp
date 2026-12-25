// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po krawedzi mozna chodzic tam i z powrotem, wiec kazda trase da sie wydluzyc o 2. Liczy sie tylko najkrotsza trasa
//    o tej samej parzystosci co d.
// 2. Najkrotsze trasy parzyste i nieparzyste daje BFS po stanach (port, parzystosc).
// 3. Pytania grupujemy wedlug s i robimy jeden BFS na kazdy port: O(n(n+m)).
// 4. Wyjatek: z portu bez szlakow nie da sie wykonac zadnego rejsu, nawet gdy s=t.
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

const int K=1000005;
int t[K],d[K],nxt_[K],head_[5005],dist_[5005][2];
bool ok[K];

void solve(){
    int n=rd(),m=rd(),k=rd();
    vector<vector<int>> g(n+1);
    while(m--){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    for(int i=1;i<=k;i++){
        int s=rd();
        t[i]=rd(), d[i]=rd();
        nxt_[i]=head_[s], head_[s]=i;
    }
    vector<pii> q;
    for(int s=1;s<=n;s++) if(head_[s] && !g[s].empty()){
        memset(dist_,-1,sizeof(dist_));
        q={{s,0}};
        dist_[s][0]=0;
        for(int i=0;i<(int)q.size();i++){
            auto [v,p]=q[i];
            for(int u:g[v]) if(dist_[u][!p]<0) dist_[u][!p]=dist_[v][p]+1, q.pb({u,!p});
        }
        for(int i=head_[s];i;i=nxt_[i]){
            int x=dist_[t[i]][d[i]%2];
            ok[i]=x>=0 && x<=d[i];
        }
    }
    for(int i=1;i<=k;i++) cout<<(ok[i] ? "TAK\n" : "NIE\n");
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
