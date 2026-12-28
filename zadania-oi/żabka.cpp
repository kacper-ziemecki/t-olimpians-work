// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kamien i oraz k najblizszych mu kamieni to spojny przedzial [l,l+k], ktory zawiera i.
// 2. Gdy i rosnie, l nie maleje: przesuwamy przedzial, dopoki kamien l+k+1 jest blizej niz kamien l.
// 3. Skok konczy sie na dalszym z koncow przedzialu, a przy remisie na lewym.
// 4. m skokow to m-krotne zlozenie tej samej funkcji - potegowanie binarne: O(n log m).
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

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

void solve(){
    int n=rd<ll>(),k=rd<ll>();       // jedna wersja rd, bo kazda ma wlasny bufor
    ll m=rd<ll>();
    vector<ll> p(n);
    for(auto& x:p) x=rd<ll>();
    vector<int> f(n),g(n),r(n);
    for(int i=0,l=0;i<n;i++){
        while(l+k+1<n && p[l+k+1]-p[i]<p[i]-p[l]) l++;
        f[i]= p[i]-p[l]>=p[l+k]-p[i] ? l : l+k;
        r[i]=i;
    }
    while(true){
        if(m&1) for(int i=0;i<n;i++) r[i]=f[r[i]];
        if(!(m/=2)) break;
        for(int i=0;i<n;i++) g[i]=f[f[i]];
        f.swap(g);
    }
    for(int i=0;i<n;i++) cout<<r[i]+1<<(i+1<n?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
