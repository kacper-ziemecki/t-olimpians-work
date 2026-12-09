// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wietrzna planeta (wietrzna) - VIII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Trasa leży wzdłuż wiatru: w jedną stronę samolot leci z prędkością v - w, w drugą v + w.
    2. t = d / (v - w) + d / (v + w) = 2dv / (v^2 - w^2), gdzie d = 200 km.
    3. Stąd w = sqrt(v^2 - 2dv / t).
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
    double v, t;
    cin >> v >> t;
    const double d = 200;
    cout << fixed << setprecision(3) << sqrt(v * v - 2 * d * v / t) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
