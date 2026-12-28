// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po wybraniu Bitowic (korzenia) koszt miedzy dwiema stacjami to 1, gdy jedna lezy na trasie drugiej do
//    korzenia, a 2 w przeciwnym razie. Par z kosztem 1 jest tyle, ile wynosi suma glebokosci.
// 2. Trzeba wiec wybrac wierzcholek o najwiekszej sumie odleglosci do pozostalych.
// 3. Przesuniecie korzenia z ojca do syna v zmienia sume o n-2*sz[v], bo sz[v] wierzcholkow jest blizej
//    o 1, a reszta dalej o 1. Wszystko liczymy w kolejnosci BFS, bez rekurencji.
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
inline unsigned rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    unsigned x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

void solve(){
    int n=rd();
    vector<int> a(n-1),b(n-1),st(n+2),adj(2*n-2),par(n+1),sz(n+1,1),q={1};
    for(int i=0;i<n-1;i++){ a[i]=rd(); b[i]=rd(); st[a[i]]++; st[b[i]]++; }
    for(int i=1;i<=n+1;i++) st[i]+=st[i-1];
    for(int i=0;i<n-1;i++){ adj[--st[a[i]]]=b[i]; adj[--st[b[i]]]=a[i]; }
    q.reserve(n);
    for(int h=0;h<n;h++){
        int v=q[h];
        for(int i=st[v];i<st[v+1];i++) if(adj[i]!=par[v]) par[adj[i]]=v, q.pb(adj[i]);
    }
    for(int h=n-1;h>0;h--) sz[par[q[h]]]+=sz[q[h]];
    // sumy wzgledem korzenia 1 (stala czesc nie ma znaczenia)
    vector<long long> s(n+1);
    int best=1;
    for(int h=1;h<n;h++){
        int v=q[h];
        s[v]=s[par[v]]+n-2*sz[v];
        if(s[v]>s[best]) best=v;
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
