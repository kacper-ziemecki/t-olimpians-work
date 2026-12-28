// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bierzemy dowolne niestrzezone miasto, stawiamy w nim ulepszona wieze i zaznaczamy wszystko w odleglosci <=2.
// 2. Wybrane miasta sa od siebie odlegle o co najmniej 3, wiec zadna zwykla wieza nie strzeze dwoch z nich.
//    Skoro k zwyklych wystarcza, wybranych jest co najwyzej k.
// 3. Kazde miasto sasiaduje z co najwyzej jednym wybranym, wiec zaznaczanie kosztuje lacznie O(n+m).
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
    int n=rd(),m=rd();
    rd();  // k nie jest potrzebne
    vector<vector<int>> g(n+1);
    while(m--){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    vector<bool> safe(n+1);
    vector<int> res;
    for(int v=1;v<=n;v++) if(!safe[v]){
        res.pb(v);
        safe[v]=true;
        for(int u:g[v]){
            safe[u]=true;
            for(int x:g[u]) safe[x]=true;
        }
    }
    cout<<res.size()<<'\n';
    for(int i=0;i<(int)res.size();i++) cout<<(i ? " " : "")<<res[i];
    cout<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
