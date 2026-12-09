// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skok na linie (skok) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Zasada zachowania energii: spadek o l + x zamienia energię potencjalną m g (l + x)
       na energię kinetyczną m v^2 / 2 i energię sprężystości liny k x^2 / 2.
    2. Stąd v = sqrt(2 g (l + x) - k x^2 / m), gdzie m = 60, k = 400, g = 10
       (wysokość 100 m nie jest potrzebna).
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
    double l, x;
    cin >> l >> x;
    const double m = 60, k = 400, g = 10;
    // energia potencjalna = kinetyczna + sprężystości liny
    double v = sqrt(2 * g * (l + x) - k * x * x / m);
    cout << fixed << setprecision(3) << v << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
