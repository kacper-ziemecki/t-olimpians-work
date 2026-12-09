// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wiosenny deszczyk (wiosenny) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Praca sił oporu to strata energii mechanicznej: Q = m g H - m v^2 / 2.
    2. Kropla zatrzymuje (100 - x)% tego ciepła: m c t = (1 - x/100) (m g H - m v^2 / 2).
    3. Masa się skraca: H = (c t / (1 - x/100) + v^2 / 2) / g, gdzie c = 4200, g = 10.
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
    double t, v, x;
    cin >> t >> v >> x;
    const double c = 4200, g = 10;
    double H = (c * t / (1 - x / 100) + v * v / 2) / g;
    cout << fixed << setprecision(3) << H << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
