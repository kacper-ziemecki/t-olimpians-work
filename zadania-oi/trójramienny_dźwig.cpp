// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pierwszy pusty wagon x musi byc poczatkiem kolejnego ruchu.
// 2. Niech p <= q. Jesli wagon x + p jest wolny, stawiamy (x, x + p, x + p + q), a jesli nie, to (x, x + q, x + p + q).
// 3. Ten zachlanny wybor zawsze trafia na wolne wagony.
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

bool zaj[360005];

void solve(){
    int p, q, n;
    cin >> p >> q >> n;
    if(p > q) swap(p, q);
    vector<array<int, 3>> wyn;
    for(int x = 1; x <= n; x++){
        if(zaj[x]) continue;
        int y = zaj[x + p] ? x + q : x + p, z = x + p + q;
        zaj[y] = zaj[z] = true;
        wyn.pb({x, y, z});
    }
    cout << wyn.size() << endl;
    for(auto &r : wyn) cout << r[0] << ' ' << r[1] << ' ' << r[2] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
