// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Siec nie ma cykli. Dla kazdego v liczymy najdluzsza trase konczaca sie w v (in) i zaczynajaca sie w v (out).
// 2. Blokujemy skrzyzowania w porzadku topologicznym. Trasa omijajaca v lezy w calosci przed v, w calosci po v
//    albo przechodzi ulica a->b, gdzie a jest przed v, a b po v.
// 3. Trzymamy wiec zbior liczb: in[a] dla wierzcholkow przed v, out[b] dla wierzcholkow po v oraz in[a]+1+out[b]
//    dla ulic ponad v. Najwieksza z nich to wynik dla v.
// 4. Kazdy wierzcholek i ulica wchodzi do zbioru i wychodzi z niego raz. Zbior to tablica licznikow i kopiec.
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
    vector<vector<int>> g(n+1),r(n+1);
    while(m--){
        int a=rd(),b=rd();
        g[a].pb(b), r[b].pb(a);
    }
    vector<int> deg(n+1),q,in(n+1),out(n+1),cnt(n+1);
    for(int v=1;v<=n;v++) if(!(deg[v]=r[v].size())) q.pb(v);
    for(int i=0;i<(int)q.size();i++) for(int u:g[q[i]]){
        in[u]=max(in[u],in[q[i]]+1);
        if(!--deg[u]) q.pb(u);
    }
    for(int i=n-1;i>=0;i--) for(int u:g[q[i]]) out[q[i]]=max(out[q[i]],out[u]+1);
    priority_queue<int> pq;
    auto add=[&](int x){ if(!cnt[x]++) pq.push(x); };
    for(int v=1;v<=n;v++) add(out[v]);
    int best=n,res=0;
    for(int v:q){
        cnt[out[v]]--;
        for(int a:r[v]) cnt[in[a]+1+out[v]]--;
        while(!pq.empty() && !cnt[pq.top()]) pq.pop();
        int x=pq.top();
        if(x<best) best=x, res=v;
        add(in[v]);
        for(int b:g[v]) add(in[v]+1+out[b]);
    }
    cout<<res<<' '<<best<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
