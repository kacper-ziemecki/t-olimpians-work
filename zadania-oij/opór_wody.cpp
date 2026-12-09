// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Opór wody (opor) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Kulka (V = 2 cm^3 = 2 * 10^-6 m^3, m = rho V) spada z H i zatrzymuje się na głębokości h, więc
       z bilansu energii: m g (H + h) = (F_wyporu + F_oporu) * h, gdzie F_wyporu = rho_w V g.
    2. F_oporu = m g (H + h) / h - rho_w V g.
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
    const double V = 2e-6, g = 10, rhoW = 1000;
    double rho, H, h;
    cin >> rho >> H >> h;
    double m = rho * V;
    cout << fixed << setprecision(3) << m * g * (H + h) / h - rhoW * V * g << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
