// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jednakowych liter nie oplaca sie zamieniac miejscami, wiec k-ta litera X z pierwszego napisu trafia na miejsce
//    k-tej litery X w drugim.
// 2. Dostajemy permutacje, a najmniejsza liczba zamian sasiadow to liczba jej inwersji.
// 3. Inwersje liczymy drzewem Fenwicka.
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

int t[1000005];

void solve(){
    int n;
    string a,b;
    cin>>n>>a>>b;
    vector<int> pos[26];
    for(int i=n-1;i>=0;i--) pos[b[i]-'A'].pb(i+1);
    ll res=0;
    for(int i=0;i<n;i++){
        vector<int>& q=pos[a[i]-'A'];
        int x=q.back(),cnt=0;
        q.pop_back();
        // ile wczesniejszych liter stoi na pozycjach <= x
        for(int j=x;j;j-=j&-j) cnt+=t[j];
        res+=i-cnt;
        for(int j=x;j<=n;j+=j&-j) t[j]++;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
