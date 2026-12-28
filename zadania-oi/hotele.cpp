// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trzy wierzcholki rowno od siebie odlegle maja wspolny srodek, od ktorego sa rowno oddalone
//    i leza w roznych poddrzewach jego sasiadow.
// 2. Dla kazdego srodka i kazdej odleglosci d trzymamy liczbe sposobow wyboru 1, 2 i 3 wierzcholkow
//    z roznych dotychczasowych poddrzew. Kolejne poddrzewo aktualizuje je od trojek do jedynek.
// 3. Razem O(n^2).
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

typedef long long ll;

vector<int> g[5005];
int cnt[5005];
ll one[5005],two[5005],three[5005];

// zlicza wierzcholki na kazdej glebokosci, zwraca najwieksza glebokosc
int dfs(int v,int p,int d){
    cnt[d]++;
    int res=d;
    for(int u:g[v]) if(u!=p) res=max(res,dfs(u,v,d+1));
    return res;
}

void solve(){
    int n;
    cin>>n;
    for(int i=1;i<n;i++){
        int a,b;
        cin>>a>>b;
        g[a].pb(b), g[b].pb(a);
    }
    ll res=0;
    for(int v=1;v<=n;v++){
        fill(one,one+n+1,0), fill(two,two+n+1,0), fill(three,three+n+1,0);
        for(int u:g[v]){
            int m=dfs(u,v,1);
            for(int d=1;d<=m;d++){
                three[d]+=two[d]*cnt[d];
                two[d]+=one[d]*cnt[d];
                one[d]+=cnt[d];
                cnt[d]=0;
            }
        }
        res+=accumulate(three,three+n+1,0LL);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
