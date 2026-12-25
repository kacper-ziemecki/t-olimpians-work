// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przestawiamy wszystko poza wypiekami, ktore zostaja na miejscu, wiec maksymalizujemy sume tego, co zostaje.
// 2. Kazdej gablocie przypisujemy jeden rodzaj i zostaje w niej tylko on.
// 3. Kazdy rodzaj, ktory w ogole wystepuje, musi dostac co najmniej jedna gablote.
// 4. Programowanie dynamiczne po gablotach z maska uzytych rodzajow (8 stanow).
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

void solve(){
    int n;
    cin >> n;
    vector<ll> dp(8,-1);
    dp[0]=0;
    ll sum[3]={0,0,0};
    for(int i=0;i<n;i++){
        ll a[3];
        for(int t=0;t<3;t++) cin >> a[t], sum[t]+=a[t];
        vector<ll> nw(8,-1);
        for(int m=0;m<8;m++) if(dp[m]>=0)
            for(int t=0;t<3;t++) nw[m|1<<t]=max(nw[m|1<<t],dp[m]+a[t]);
        dp=nw;
    }
    ll best=0;
    for(int m=0;m<8;m++){
        bool ok=dp[m]>=0;
        for(int t=0;t<3;t++) if(sum[t] && !(m>>t&1)) ok=false;
        if(ok) best=max(best,dp[m]);
    }
    cout << sum[0]+sum[1]+sum[2]-best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
