// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Binarnie szukamy M. Dla ustalonego M liczymy od lisci zbior F[v] wysokosci, na ktorych mozna postawic podest v,
//    patrzac tylko na jego poddrzewo.
// 2. Krawedz skierowana do dziecka u ogranicza v z jednej strony: v < max F[u] albo v > min F[u].
// 3. Krawedz bez kierunku zabrania czegokolwiek tylko wtedy, gdy F[u] ma jeden element - wtedy zabrania tej wysokosci.
// 4. Zatem F[v] to przedzial bez kilku punktow, a wyzej potrzebne sa tylko jego minimum i maksimum
//    (jeden element, gdy sa rowne). Liczymy je, omijajac zabronione punkty z obu koncow - O(stopien).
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

typedef pair<int,int> pii;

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

void test(){
    int n=rd();
    vector<vector<pii>>g(n+1); // (sasiad, typ): 1 - sasiad wyzej, -1 - sasiad nizej, 0 - dowolnie
    for(int i=1;i<n;i++){
        int a=rd(),b=rd(),d=rd();
        g[a].pb({b,d});
        g[b].pb({a,-d});
    }
    vector<int>q={1},par(n+1),mn(n+1),mx(n+1),ban(n+2);
    for(int i=0;i<(int)q.size();i++)
        for(auto [u,d]:g[q[i]]) if(u!=par[q[i]]){
            par[u]=q[i];
            q.pb(u);
        }
    auto check=[&](int M){ // czy wystarczy wysokosc M
        fill(ban.begin(),ban.end(),0);
        for(int i=n-1;i>=0;i--){
            int v=q[i],l=1,r=M;
            for(auto [u,d]:g[v]) if(u!=par[v]){
                if(d==1) r=min(r,mx[u]-1);
                else if(d==-1) l=max(l,mn[u]+1);
                else if(mn[u]==mx[u]) ban[mn[u]]=v;
            }
            while(l<=r && ban[l]==v) l++;
            while(l<=r && ban[r]==v) r--;
            if(l>r) return false;
            mn[v]=l; mx[v]=r;
        }
        return true;
    };
    int lo=2,hi=n;
    while(lo<hi){
        int s=(lo+hi)/2;
        if(check(s)) hi=s;
        else lo=s+1;
    }
    cout<<lo<<endl;
}

void solve(){
    int t=rd();
    while(t--) test();
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
