// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Miasto 1 jest ustalone, wiec podzialow jest C(25,12), okolo 5 milionow - mozna sprawdzic wszystkie.
// 2. Dokladamy miasta po kolei do jednej z polowek. Koszt rosnie o liczbe sasiadow nowego miasta w drugiej
//    polowce, co liczymy na maskach bitowych.
// 3. Gdy koszt jest juz nie mniejszy od najlepszego, przerywamy.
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

int n,m,adj[30],best=INT_MAX,res;
unsigned char pc[1<<13];
int bits(int x){ return pc[x&8191]+pc[x>>13]; }

// v - nastepne miasto, A i B - polowki, a i b - ile miejsc w nich zostalo
void rec(int v,int A,int B,int a,int b,int cost){
    if(cost>=best) return;
    if(v==n){ best=cost; res=A; return; }
    if(a) rec(v+1,A|1<<v,B,a-1,b,cost+bits(adj[v]&B));
    if(b) rec(v+1,A,B|1<<v,a,b-1,cost+bits(adj[v]&A));
}

void solve(){
    for(int i=1;i<1<<13;i++) pc[i]=pc[i/2]+i%2;
    cin >> n >> m;
    while(m--){
        int u,v;
        cin >> u >> v;
        u--; v--;
        adj[u]|=1<<v; adj[v]|=1<<u;
    }
    rec(1,1,0,n/2-1,n/2,0);
    cout << 1;
    for(int i=1;i<n;i++) if(res>>i&1) cout << ' ' << i+1;
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
