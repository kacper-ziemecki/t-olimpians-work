// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Chłopiec i kamień (kamien) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Z zasady zachowania energii prędkość początkowa spełnia v0^2 = v^2 + 2 g h.
    2. Kamień rzucony pionowo w górę wraca na ziemię po czasie t = 2 v0 / g.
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
    double h, v, g = 10;
    cin >> h >> v;
    cout << fixed << setprecision(3) << 2 * sqrt(v * v + 2 * g * h) / g << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
