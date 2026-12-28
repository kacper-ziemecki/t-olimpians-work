// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy od lisci do korzenia i odkladamy decyzje jak najpozniej (zachlannie).
// 2. need[v][d] = pokoje z poddrzewa v bez gasnicy w odleglosci d od v,
//    have[v][d] = wolne miejsca w gasnicach odleglych o d od v.
// 3. Pokoj w odleglosci dokladnie k musi dostac gasnice w v - wyzej bedzie juz za daleko.
// 4. Pokoj i gasnice o sumie odleglosci k lub k-1 trzeba sparowac teraz, bo u ojca suma rosnie o 2.
// 5. W korzeniu parujemy wszystko co sie da, a reszta dostaje ceil(reszta/s) gasnic.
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

const int N=100005;
int need[N][21],have[N][21],n,s,k;

// paruje pokoje w odleglosci i z gasnicami w odleglosci j
void match(int v,int i,int j){
    int x=min(need[v][i],have[v][j]);
    need[v][i]-=x;
    have[v][j]-=x;
}

void solve(){
    cin>>n>>s>>k;
    vector<vector<int>> g(n+1);
    for(int i=1,a,b;i<n;i++){
        cin>>a>>b;
        g[a].pb(b);
        g[b].pb(a);
    }
    vector<int> q={1},par(n+1);
    for(int i=0;i<(int)q.size();i++){
        int v=q[i];
        for(int u:g[v]) if(u!=par[v]) par[u]=v, q.pb(u);
    }
    int res=0;
    for(int t=n-1;t>=0;t--){
        int v=q[t];
        need[v][0]++;
        for(int u:g[v]) if(u!=par[v])
            for(int d=0;d<k;d++){
                need[v][d+1]+=need[u][d];
                have[v][d+1]=min(n,have[v][d+1]+have[u][d]);   // wiecej niz n miejsc nie trzeba
            }
        // pokoje, dla ktorych to ostatnia szansa
        int c=(need[v][k]+s-1)/s;
        res+=c;
        have[v][0]=min((ll)n,(ll)c*s-need[v][k]);
        need[v][k]=0;
        if(v!=1){
            for(int i=0;i<=k;i++) match(v,i,k-i);
            for(int i=0;i<k;i++) match(v,i,k-1-i);
        }else{
            int rest=0;
            for(int i=k;i>=0;i--){
                for(int j=k-i;j>=0;j--) match(v,i,j);
                rest+=need[v][i];
            }
            res+=(rest+s-1)/s;
        }
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
