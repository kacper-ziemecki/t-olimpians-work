// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rowerzyści (rowerzysci) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Odległość między miejscowościami s jest ta sama w obu sytuacjach:
       s = (v1 + v2) t1 (jazda naprzeciw) oraz s = (v1 - v2) t2 (pościg).
    2. Stąd v2 = v1 (t2 - t1) / (t1 + t2), gdzie v1 = 12.84 m/s (jednostki czasu się skracają).
    Złożoność: O(1).
*/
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
    double t1, t2;
    cin >> t1 >> t2;
    const double v1 = 12.84;
    cout << fixed << setprecision(3) << v1 * (t2 - t1) / (t1 + t2) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
