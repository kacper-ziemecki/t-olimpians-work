// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Patrzymy na roznice d_i = a_i - a_(i-1). Zabranie x kamieni z kupki i zmniejsza d_i o x i zwieksza d_(i+1) o x.
// 2. To jest Nim schodkowy: zetony przesuwamy w prawo, a z ostatniej kupki znikaja.
// 3. Licza sie tylko roznice d_n, d_(n-2), d_(n-4), ... - ruch na pozostalych przeciwnik od razu odwraca.
// 4. Pierwszy gracz wygrywa, gdy xor tych roznic jest niezerowy.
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

void solve(){
    int t;
    cin>>t;
    while(t--){
        int n,x=0;
        cin>>n;
        vector<int> a(n+1);
        for(int i=1;i<=n;i++) cin>>a[i];
        for(int i=n;i>=1;i-=2) x^=a[i]-a[i-1];
        cout<<(x?"TAK":"NIE")<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
