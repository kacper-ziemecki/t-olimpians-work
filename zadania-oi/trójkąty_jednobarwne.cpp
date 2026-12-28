// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Latwiej policzyc trojkaty roznobarwne: kazdy ma dokladnie dwa wierzcholki, z ktorych wychodza
//    boki roznych kolorow.
// 2. Wierzcholek o c czerwonych odcinkach daje c * (n - 1 - c) takich par bokow.
// 3. Wynik = wszystkie trojkaty n(n-1)(n-2)/6 minus polowa sumy c * (n - 1 - c).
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
    long long n, m;
    cin >> n >> m;
    vector<long long> c(n + 1);
    while(m--){
        int p, k;
        cin >> p >> k;
        c[p]++;
        c[k]++;
    }
    long long rozne = 0;
    for(int i = 1; i <= n; i++) rozne += c[i] * (n - 1 - c[i]);
    cout << n * (n - 1) * (n - 2) / 6 - rozne / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
