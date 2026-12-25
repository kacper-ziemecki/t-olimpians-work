// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stan to (miejscowosc, zbior posiadanych mieczy): 200*2^13 stanow.
// 2. Miecze sa darmowe, wiec po wejsciu do miejscowosci od razu bierzemy wszystkie dostepne.
// 3. Droga jest przejezdna, gdy zbior jej potworow zawiera sie w zbiorze mieczy.
// 4. Czasy drog sa <=500, wiec zamiast kopca wystarcza Dijkstra na 501 kubelkach ulozonych cyklicznie.
// 5. Pamiec jest mala, dlatego kubelki to listy dwukierunkowe - kazdy stan jest najwyzej w jednym z nich.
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

const int V=201<<13,C=501;
int dist[V],nxt[V],prv[V],head[C];
struct Road{ int to,t,need; };
vector<Road> g[201];

void solve(){
    int n,m,p,k;
    cin>>n>>m>>p>>k;
    vector<int> smith(n+1);
    auto readSet=[&](){
        int q,s=0,r;
        cin>>q;
        while(q--) cin>>r, s|=1<<(r-1);
        return s;
    };
    while(k--){
        int v;
        cin>>v;
        smith[v]|=readSet();
    }
    while(m--){
        int a,b,t;
        cin>>a>>b>>t;
        int s=readSet();
        g[a].pb({b,t,s});
        g[b].pb({a,t,s});
    }
    memset(dist,-1,sizeof(dist));
    memset(head,-1,sizeof(head));
    int inside=0;                              // ile stanow czeka w kubelkach
    auto insert=[&](int s,int d){
        int b=d%C;
        dist[s]=d;
        prv[s]=-1;
        nxt[s]=head[b];
        if(head[b]>=0) prv[head[b]]=s;
        head[b]=s;
        inside++;
    };
    auto erase=[&](int s){
        if(prv[s]>=0) nxt[prv[s]]=nxt[s];
        else head[dist[s]%C]=nxt[s];
        if(nxt[s]>=0) prv[nxt[s]]=prv[s];
        inside--;
    };
    insert(1<<13|smith[1],0);
    for(int d=0;inside;d++)
        while(head[d%C]>=0){
            int s=head[d%C],v=s>>13,mask=s&8191;
            erase(s);
            if(v==n){ cout<<d<<'\n'; return; }
            for(auto& e:g[v]) if((e.need&mask)==e.need){
                int u=e.to<<13|mask|smith[e.to];
                if(dist[u]<0) insert(u,d+e.t);
                else if(dist[u]>d+e.t) erase(u), insert(u,d+e.t);
            }
        }
    cout<<-1<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
