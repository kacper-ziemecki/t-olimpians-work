// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kawa (kawa) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Opór grzałki: R = rho l / S = 2e-7 * 2 / 1e-6 = 0.4 oma, moc P = U^2 / R = 360 W.
    2. Woda dostaje 90% energii: 0.9 P T = m c (100 - t).
    3. Czas: T = m c (100 - t) / (0.9 P).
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
    double m, t;
    cin >> m >> t;
    const double rho = 2e-7, l = 2, S = 1e-6, U = 12, c = 4200, eta = 0.9;
    double P = U * U / (rho * l / S); // moc grzałki
    cout << fixed << setprecision(3) << m * c * (100 - t) / (eta * P) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
