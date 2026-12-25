// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy od korytarza mrowkojada do lisci. Dla kazdej komory trzymamy przedzial licznosci grup, ktore wchodzac
//    do niej od strony liscia dadza w korytarzu dokladnie k mrowek.
// 2. Jesli na wyjsciu z komory ma byc od lo do hi mrowek, a grupa dzieli sie na d czesci, to na wejsciu musi byc
//    od lo*d do (hi+1)*d-1.
// 3. W lisciu liczymy grupy o licznosci z przedzialu (posortowana tablica i wyszukiwanie binarne).
// 4. Gdy lo przekroczy 10^9, dalej nie idziemy.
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
    int n=rd(),G=rd(),k=rd();
    vector<int> m(G);
    for(int& x:m) x=rd();
    sort(m.begin(),m.end());
    vector<vector<int>> g(n+1);
    int A=0,B=0;
    for(int i=1;i<n;i++){
        int a=rd(),b=rd();
        if(i==1) A=a, B=b;
        g[a].pb(b), g[b].pb(a);
    }
    struct E{ int v,p,lo,hi; };
    vector<E> q={{A,B,k,k},{B,A,k,k}};
    ll res=0;
    while(!q.empty()){
        auto [v,p,lo,hi]=q.back();
        q.pop_back();
        int d=g[v].size()-1;
        if(!d){ res+=upper_bound(m.begin(),m.end(),hi)-lower_bound(m.begin(),m.end(),lo); continue; }
        ll l=(ll)lo*d,h=min((hi+1LL)*d-1,1000000000LL);
        if(l<=h) for(int u:g[v]) if(u!=p) q.pb({u,v,(int)l,(int)h});
    }
    cout<<res*k<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
