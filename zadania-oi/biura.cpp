// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dwie osoby bez swoich numerow musza byc w jednym biurze, wiec biura to spojne skladowe dopelnienia grafu.
// 2. BFS po dopelnieniu: trzymamy liste nieodwiedzonych. Dla v zaznaczamy sasiadow v, a z listy
//    zabieramy do kolejki wszystkich niezaznaczonych.
// 3. Osoba zostaje na liscie tylko, gdy ma krawedz z v, wiec razem wychodzi O(n+m).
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

// szybkie wczytywanie nieujemnych liczb
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

void solve(){
    int n=rd(),m=rd();
    vector<int> A(m),B(m),st(n+2),adj(2*m);
    for(int i=0;i<m;i++){ A[i]=rd(); B[i]=rd(); st[A[i]]++; st[B[i]]++; }
    // sasiedzi v leza w adj[st[v]..st[v+1]-1]
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<m;i++){ adj[--st[A[i]]]=B[i]; adj[--st[B[i]]]=A[i]; }
    vector<int> rest(n),mark(n+1),res;
    iota(rest.begin(),rest.end(),1);
    while(!rest.empty()){
        vector<int> q={rest.back()};
        rest.pop_back();
        for(size_t h=0;h<q.size();h++){
            int v=q[h];
            for(int i=st[v];i<st[v+1];i++) mark[adj[i]]=v;
            size_t keep=0;
            for(int u:rest) if(mark[u]==v) rest[keep++]=u; else q.pb(u);
            rest.resize(keep);
        }
        res.pb(q.size());
    }
    sort(res.begin(),res.end());
    cout << res.size() << endl;
    for(size_t i=0;i<res.size();i++) cout << (i?" ":"") << res[i];
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
