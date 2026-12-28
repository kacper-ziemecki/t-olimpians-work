// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczbe ekip k szukamy binarnie. Krol, ktory sie cofa, tylko daje wiecej czasu, wiec rozpatrujemy droge w dol.
// 2. need[v] = ile lukow w poddrzewie v (bez v) musi byc gotowych, zanim krol wejdzie do v.
// 3. W dniu, gdy krol jest w v, powstaje k lukow, a wszystkie dzieci musza byc gotowe:
//    need[v] = max(0, suma po dzieciach (need[u]+1) - k).
// 4. k wystarcza, gdy need[1]=0. Liczymy w odwrotnej kolejnosci BFS, bez rekurencji.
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
    int n=rd();
    vector<vector<int>> g(n+1);
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        g[a].pb(b), g[b].pb(a);
    }
    vector<int> par(n+1),q={1},need(n+1);
    for(int i=0;i<(int)q.size();i++) for(int u:g[q[i]]) if(u!=par[q[i]]) par[u]=q[i], q.pb(u);
    int lo=0,hi=n;
    while(lo<hi){
        int k=(lo+hi)/2;
        fill(need.begin(),need.end(),0);
        for(int i=n-1;i>=0;i--){
            int v=q[i];
            need[v]=max(0,need[v]-k);
            need[par[v]]+=need[v]+1;
        }
        if(need[1]) lo=k+1;
        else hi=k;
    }
    cout<<lo<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
