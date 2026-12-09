// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trzy żarówki (zarowki) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Opór żarówki: R = U^2 / P, gdzie U = 230 V.
    2. Dwie szeregowo (2R) równolegle z trzecią (R): opór zastępczy 2R * R / 3R = 2R / 3.
    3. Natężenie: I = U / (2R/3) = 3 U / (2R) = 3 P / (2 U).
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
    double P, U = 230;
    cin >> P;
    cout << fixed << setprecision(3) << 3 * P / (2 * U) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
