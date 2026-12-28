// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech F<=k<G to sasiednie liczby Fibonacciego. W optymalnym rozkladzie oplaca sie uzyc F albo G.
// 2. Dostajemy f(k) = 1 + min(f(k-F), f(G-k)). Druga mozliwosc tylko wtedy, gdy G-k<k.
// 3. Argument szybko maleje, a z mapa wynikow roznych stanow jest bardzo malo.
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

vector<ll> fib={1,2};
map<ll,int> memo;

int f(ll k){
    if(!k) return 0;
    if(memo.count(k)) return memo[k];
    int i=upper_bound(fib.begin(),fib.end(),k)-fib.begin();
    int res=f(k-fib[i-1]);
    if(fib[i]-k<k) res=min(res,f(fib[i]-k));
    return memo[k]=res+1;
}

void solve(){
    while(fib.back()<(ll)1e18) fib.pb(fib.back()+fib[fib.size()-2]);
    int p;
    cin>>p;
    while(p--){
        ll k;
        cin>>k;
        cout<<f(k)<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
