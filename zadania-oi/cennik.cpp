// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech d to odleglosc koleja (w odcinkach) od k. Optymalna trasa to jedna z trzech:
//    - sama kolej: d*a,
//    - d/2 lotow i ewentualnie jeden odcinek koleja: (d/2)*b+(d%2)*a,
//    - same loty: f*b, gdzie f to najmniejsza liczba lotow (wazne tylko dla nieparzystych d).
// 2. f liczymy drugim BFS, w ktorym krok to przejscie u-v-w, gdy u i w nie sa sasiadami.
// 3. Gdy w zostaje odwiedzone z v, usuwamy w z listy v. Na liscie zostaja tylko sasiedzi u, czyli trojkaty,
//    a tych jest O(m*sqrt(m)), wiec calosc jest szybka.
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
    int n=rd(),m=rd(),k=rd(),a=rd(),b=rd();
    vector<vector<int>> g(n+1);
    while(m--){
        int u=rd(),v=rd();
        g[u].pb(v), g[v].pb(u);
    }
    vector<int> d(n+1,-1),f(n+1,-1),mark(n+1),q={k};
    d[k]=f[k]=0;
    for(int i=0;i<(int)q.size();i++)
        for(int v:g[q[i]]) if(d[v]<0) d[v]=d[q[i]]+1, q.pb(v);
    // BFS po lotach: g2[v] - sasiedzi v jeszcze nieodwiedzeni przez v
    vector<vector<int>> g2=g;
    q={k};
    for(int i=0;i<(int)q.size();i++){
        int u=q[i];
        for(int v:g[u]) mark[v]=u;
        for(int v:g[u]){
            int c=0;
            for(int w:g2[v]){
                if(mark[w]==u) g2[v][c++]=w;
                else if(f[w]<0) f[w]=f[u]+1, q.pb(w);
            }
            g2[v].resize(c);
        }
    }
    for(int i=1;i<=n;i++){
        int res=min(d[i]*a,d[i]/2*b+d[i]%2*a);
        if(f[i]>=0) res=min(res,f[i]*b);
        cout<<res<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
