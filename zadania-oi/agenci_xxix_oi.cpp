// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Drzewo dzieli sie na k spojnych czesci, po jednym agencie w kazdej. Agent obchodzi swoja czesc w czasie
//    2*(liczba krawedzi) - (najdluzsza sciezka od jego startu), bo nie musi wracac.
// 2. Suma krawedzi czesci to zawsze n-k, wiec maksymalizujemy laczna dlugosc rozlacznych sciezek zaczynajacych sie u agentow.
// 3. Dynamika na drzewie, stany wierzcholka v:
//    up   - sciezka konczy sie w v i moze isc dalej do ojca,
//    down - sciezka ma wejsc do v od ojca,
//    best - najlepszy wynik poddrzewa bez krawedzi do ojca.
// 4. Zysk z przedluzenia do dziecka c: (up[c] lub down[c]) + 1 - best[c]. W zwyklym wierzcholku mozna polaczyc
//    sciezke przychodzaca z jednego dziecka z wyjsciem do innego.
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

const int INF=1e9;

void solve(){
    int n=rd(),k=rd();
    vector<char> ag(n+1);
    for(int i=0;i<k;i++) ag[rd()]=1;
    vector<int> A(n),B(n),st(n+2),adj(2*n);
    for(int i=1;i<n;i++){
        A[i]=rd();
        B[i]=rd();
        st[A[i]]++;
        st[B[i]]++;
    }
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=1;i<n;i++){
        adj[--st[A[i]]]=B[i];
        adj[--st[B[i]]]=A[i];
    }
    vector<int> ord={1},par(n+1);
    for(int i=0;i<(int)ord.size();i++){
        int v=ord[i];
        for(int e=st[v];e<st[v+1];e++)
            if(adj[e]!=par[v]){
                par[adj[e]]=v;
                ord.pb(adj[e]);
            }
    }
    vector<int> best(n+1),up(n+1),down(n+1);
    for(int i=n-1;i>=0;i--){
        int v=ord[i],base=0;
        int gu=-INF,gd=-INF,both=-INF;       // najlepszy zysk z up, z down i z pary roznych dzieci
        for(int e=st[v];e<st[v+1];e++){
            int c=adj[e];
            if(c==par[v]) continue;
            base+=best[c];
            int u=max(-INF,up[c]+1-best[c]),d=max(-INF,down[c]+1-best[c]);
            both=max({both,gu+d,gd+u});
            gu=max(gu,u);
            gd=max(gd,d);
        }
        if(ag[v]){
            up[v]=base;
            down[v]=-INF;
            best[v]=base+max(0,gd);
        }
        else{
            up[v]=max(-INF,base+gu);
            down[v]=base+max(0,gd);
            best[v]=base+max({0,gu,both});
        }
    }
    cout << 2*(n-k)-best[1] << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
