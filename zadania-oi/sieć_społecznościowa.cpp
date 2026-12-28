// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Opinie sasiadow roznia sie o 1, wiec graf musi byc dwudzielny, a jedna strona kazdej spojnej ma opinie nieparzyste.
//    Dla kazdej spojnej sprawdzamy oba wybory tej strony.
// 2. Wybieramy zbior P osob z opinia 1 (strona nieparzysta) i Q z opinia k (strona o parzystosci k).
//    Da sie to rozszerzyc na wszystkich dokladnie wtedy, gdy dist(p,q) >= k-1 dla kazdych p z P, q z Q.
// 3. Szukamy wiec najwiekszego zbioru niezaleznego w grafie dwudzielnym konfliktow dist < k-1:
//    |L|+|R| minus najwieksze skojarzenie, a sam zbior z twierdzenia Koniga.
// 4. Rozszerzenie: opinia v = max(1 lub 2 wedlug parzystosci, k - odleglosc od najblizszego q z Q).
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

const int INF=1e9;
int n,m,k,d[205][205],mt[205];
bool vis[205],seenR[205];
vector<int>g[205],L,R;

bool aug(int v){ // sciezka powiekszajaca z v (strona opinii 1)
    vis[v]=1;
    for(int u:R) if(d[v][u]<k-1 && !seenR[u]){
        seenR[u]=1;
        if(!mt[u] || (!vis[mt[u]] && aug(mt[u]))){
            mt[u]=v;
            return 1;
        }
    }
    return 0;
}

void solve(){
    cin>>n>>m>>k;
    while(m--){
        int a,b;
        cin>>a>>b;
        g[a].pb(b);
        g[b].pb(a);
    }
    for(int s=1;s<=n;s++){ // odleglosci BFS-em
        fill(d[s],d[s]+n+1,INF);
        vector<int>q={s};
        d[s][s]=0;
        for(int i=0;i<(int)q.size();i++)
            for(int u:g[q[i]]) if(d[s][u]==INF){
                d[s][u]=d[s][q[i]]+1;
                q.pb(u);
            }
        for(int v:q) for(int u:g[v]) if((d[s][u]-d[s][v])%2==0){
            cout<<"NIE"<<endl;
            return;
        }
    }
    int total=0;
    vector<int>res(n+1);
    for(int s=1;s<=n;s++) if(!res[s]){
        int best=-1;
        vector<int>val(n+1);
        for(int c=0;c<2;c++){ // c - ktora strona ma opinie nieparzyste
            L.clear(); R.clear();
            for(int v=1;v<=n;v++) if(d[s][v]<INF){
                if(d[s][v]%2==c) L.pb(v);
                if((d[s][v]+c)%2==(k+1)%2) R.pb(v);
            }
            fill(mt,mt+n+1,0);
            int cnt=L.size()+R.size();
            set<int>un; // niesparowane z L
            for(int v:L){
                fill(vis,vis+n+1,0);
                fill(seenR,seenR+n+1,0);
                if(aug(v)) cnt--;
                else un.insert(v);
            }
            if(cnt<=best) continue;
            best=cnt;
            for(int u:R) un.erase(mt[u]);
            fill(vis,vis+n+1,0);
            fill(seenR,seenR+n+1,0);
            for(int v:un) if(!vis[v]) aug(v); // juz sie nie uda, ale oznaczy osiagalne
            for(int v=1;v<=n;v++) if(d[s][v]<INF){
                val[v]=d[s][v]%2==c?1:2;
                for(int u:R) if(!seenR[u]) val[v]=max(val[v],k-d[v][u]); // Q to nieosiagalne z R
            }
        }
        total+=best;
        for(int v=1;v<=n;v++) if(val[v]) res[v]=val[v];
    }
    cout<<total<<endl;
    for(int v=1;v<=n;v++) cout<<(v>1?" ":"")<<res[v];
    cout<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
