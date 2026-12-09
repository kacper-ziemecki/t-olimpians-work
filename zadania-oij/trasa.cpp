// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trasa (tur) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Odcinki mają równą długość L, więc średnia szybkość v = 2L / (L/v1 + L/v2),
       czyli 2/v = 1/v1 + 1/v2.
    2. Stąd v2 = 1 / (2/v - 1/v1) = v * v1 / (2 v1 - v), gdzie v1 = 1.4 (v <= 1.6 < 2.8, więc mianownik > 0).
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
    double v, v1 = 1.4;
    cin >> v;
    cout << fixed << setprecision(3) << v * v1 / (2 * v1 - v) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
