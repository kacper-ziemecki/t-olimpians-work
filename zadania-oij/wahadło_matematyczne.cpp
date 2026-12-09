// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wahadło matematyczne (wahadlo) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Okres wahadła: T = 2 pi sqrt(L / g), czyli L = g T^2 / (4 pi^2).
    2. Wydłużenie: L2 - L1 = g (T2^2 - T1^2) / (4 pi^2).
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
    const double g = 10, PI = acos(-1.0);
    double T1, T2;
    cin >> T1 >> T2;
    cout << fixed << setprecision(3) << g * (T2 * T2 - T1 * T1) / (4 * PI * PI) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
