// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rowerzystka Monika (rowerzystka) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Podjazd i zjazd mają tę samą długość L, więc średnia szybkość to 2L / (L/v1 + L/v2).
    2. Po skróceniu L: v = 2 v1 v2 / (v1 + v2) (średnia harmoniczna).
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
    double v1, v2;
    cin >> v1 >> v2;
    cout << fixed << setprecision(2) << 2 * v1 * v2 / (v1 + v2) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
