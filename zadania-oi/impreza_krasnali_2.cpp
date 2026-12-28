// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Czapka wymieniona pierwszy raz przez krasnala l, a ostatni przez r, stoi na miejscu z przedzialu [r-1, l+1]
//    (musi byc r-l <= 2).
// 2. Przegladamy krasnali od lewej. Przy pierwszym wymienieniu czapki wybieramy jej miejsce wsrod i-1, i, i+1,
//    wiec wystarczy maska zajetosci tych trzech miejsc.
// 3. Czapki niewymienione ustawiamy dowolnie: mnozymy przez silnie ich liczby.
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

const ll MOD=1e9+7;

void solve(){
    int n;
    cin >> n;
    vector<int> h(n+1),f(n+1),r(n+1);
    int diff=0;
    for(int i=1;i<=n;i++){
        cin >> h[i];
        if(!f[h[i]]){
            f[h[i]]=i;
            diff++;
        }
        r[h[i]]=i;
    }
    vector<ll> d(8);                         // bity: zajete i-1, i, i+1
    d[0]=1;
    for(int i=1;i<=n;i++){
        vector<ll> e(8);
        for(int m=0;m<8;m++) e[m>>1]+=d[m];
        for(auto &x:e) x%=MOD;
        if(f[h[i]]==i){
            d.assign(8,0);
            for(int m=0;m<8;m++)
                for(int b=0;b<3;b++){
                    int p=i-1+b;
                    if(p<1 || p>n || p<r[h[i]]-1 || m>>b&1) continue;
                    d[m|1<<b]+=e[m];
                }
        }
        else d=e;
    }
    ll res=0;
    for(ll x:d) res+=x%MOD;
    res%=MOD;
    for(int i=1;i<=n-diff;i++) res=res*i%MOD;
    cout << res << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
