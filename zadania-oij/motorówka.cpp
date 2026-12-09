// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Motorówka (motorowka) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Z prądem łódź płynie z szybkością v1 + v2, pod prąd v1 - v2, a dystans jest ten sam:
       s = (v1 + v2) t1, gdzie t1 = 20 min = 1200 s.
    2. Czas powrotu: t2 = 1200 (v1 + v2) / (v1 - v2) sekund.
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
    cout << fixed << setprecision(3) << 1200.0 * (v1 + v2) / (v1 - v2) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
