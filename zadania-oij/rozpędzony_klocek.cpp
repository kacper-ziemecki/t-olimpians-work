// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rozpędzony klocek (klocek) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Siła tarcia T = mi * m * g = 0.8 * 2 * 10 = 16 N, przyspieszenie a = (F - T) / m.
    2. Droga do prędkości v: s = v^2 / (2a) = v^2 / (F - T).
    3. Gdy F <= T, klocek się nie rusza - wypisujemy 0.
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
    double F, v;
    cin >> F >> v;
    const double T = 0.8 * 2 * 10; // siła tarcia
    if(F <= T){ cout << 0 << endl; return; }
    cout << fixed << setprecision(3) << v * v / (F - T) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
