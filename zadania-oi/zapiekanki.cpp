// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pieczenie konczy sie albo w chwili przyjscia klienta (czekamy na niego), albo dokladnie d
//    po poprzednim. Stan to (i obsluzonych, chwila T wolnego piekarnika), a T ma postac
//    t[j]+m*d, wiec stanow jest O(k^2).
// 2. Konczac o chwili T+d wydajemy zapiekanki wszystkim czekajacym (najwyzej z osobom).
// 3. Konczac w chwili t[j]>T+d obslugujemy klientow i+1..j (j-i<=z) - otrzymujemy stan (j,t[j]).
// 4. Dla ustalonego i sortujemy stany po T i zostawiamy tylko coraz tansze. Wtedy dla rosnacego
//    j najtanszy stan z T+d<t[j] znajduje przesuwajacy sie wskaznik. Razem O(k^2 log k).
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
typedef pair<ll,ll> pll;

void solve(){
    int k,z,d;
    cin>>k>>z>>d;
    vector<ll> t(k+1),s(k+1);
    for(int i=1;i<=k;i++) cin>>t[i], s[i]=s[i-1]+t[i];
    const ll INF=1e18;
    vector<ll> dp(k+1,INF);     // dp[j] = koszt stanu (j,t[j])
    vector<vector<pll>> st(k+1); // st[i] = stany (T,koszt) po i klientach
    st[0].pb({0,0});
    for(int i=0;i<=k;i++){
        if(i && dp[i]<INF) st[i].pb({t[i],dp[i]});
        sort(st[i].begin(),st[i].end());
        vector<pll> p;
        for(auto &x:st[i]) if(p.empty() || x.second<p.back().second) p.pb(x);
        vector<pll>().swap(st[i]);
        if(i==k){ cout<<p.back().second<<endl; return; }
        int r=min(k,i+z);
        // czekamy na klienta j
        size_t h=0;
        for(int j=i+1;j<=r;j++){
            while(h<p.size() && p[h].first+d<t[j]) h++;
            if(h) dp[j]=min(dp[j],p[h-1].second+(j-i)*t[j]-s[j]+s[i]);
        }
        // pieczemy od razu po poprzednim razie
        int c=i;
        for(auto &x:p){
            ll f=x.first+d;
            while(c<r && t[c+1]<=f) c++;
            if(c>i) st[c].pb({f,x.second+(c-i)*f-s[c]+s[i]});
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
