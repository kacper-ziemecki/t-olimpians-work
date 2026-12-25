// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Miasto bez zadnej drogi musialoby miec filie obu gildii, wiec wtedy odpowiedz to NIE.
// 2. W pozostalych przypadkach zawsze sie da: w kazdej spojnej skladowej bierzemy drzewo BFS.
// 3. Parzyste poziomy drzewa dostaja K, a nieparzyste S. Kazde miasto ma wtedy sasiada (ojca lub syna)
//    z przeciwna litera.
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

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

void solve(){
    int n=rd(),m=rd();
    vector<vector<int>> g(n+1);
    while(m--){
        int a=rd(),b=rd();
        g[a].pb(b);
        g[b].pb(a);
    }
    string c(n+1,0);
    for(int s=1;s<=n;s++) if(!c[s]){
        if(g[s].empty()){ cout<<"NIE\n"; return; }
        c[s]='K';
        vector<int> q={s};
        for(int i=0;i<(int)q.size();i++){
            int v=q[i];
            for(int u:g[v]) if(!c[u]) c[u]=c[v]^'K'^'S', q.pb(u);
        }
    }
    cout<<"TAK\n";
    for(int i=1;i<=n;i++) cout<<c[i]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
